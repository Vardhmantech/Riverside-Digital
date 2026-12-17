import { aiAudit, aiProfileAudit, type BrandRead, type DesignFinding } from "./aiAudit";
import { PLATFORM_NAMES, detectPlatform, profileHandle, type Platform, type Shot } from "./social";

export type AuditScores = {
  brandClarity: number;
  socialPresence: number;
  contentStrategy: number;
  seoVisibility: number;
  automationReadiness: number;
};

export type AuditResult = {
  platform: Platform;
  input: string;
  normalized: string;
  scores: AuditScores;
  quickWins: string[];
  notes: string;
  fetched: boolean;
  durationMs: number;
  /** Claude's read of the site: per-area design scores and notes. */
  design?: DesignFinding[];
  /** Longer-term improvements and an ordered plan (AI read only). */
  recommendations?: string[];
  nextSteps?: string[];
  brand?: BrandRead | null;
};

const CATEGORIES = ["Brand Clarity", "Social Presence", "Content Strategy", "SEO Visibility", "Automation Readiness"];

function clamp(n: number) {
  return Math.max(5, Math.min(98, Math.round(n)));
}

export function normalizeInput(input: string): string {
  const t = input.trim();
  if (!t) return "";
  if (t.startsWith("@")) return t.toLowerCase();
  let url = t.toLowerCase();
  if (!/^https?:\/\//.test(url)) url = "https://" + url;
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "") + (u.pathname !== "/" ? u.pathname : "");
  } catch {
    return t.toLowerCase();
  }
}

function abortAfter(ms: number): AbortSignal {
  const ctrl = new AbortController();
  setTimeout(() => ctrl.abort(), ms);
  return ctrl.signal;
}

async function fetchWithTimeout(url: string, ms = 12000): Promise<{ html: string; ms: number; finalUrl: string } | null> {
  const start = Date.now();
  try {
    let target = url.startsWith("http") ? url : `https://${url}`;
    const res = await fetch(target, {
      signal: abortAfter(ms),
      headers: { "User-Agent": "RiversideAudit/1.0 (+https://riverside.digital)" },
      redirect: "follow",
    } as any);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html") && !ct.includes("text/")) return null;
    const html = (await res.text()).slice(0, 400_000);
    return { html, ms: Date.now() - start, finalUrl: res.url || target };
  } catch {
    return null;
  }
}

/** Visible text — script/style/noscript content and comments excluded. */
function textOf(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ");
}

function wordCount(html: string): number {
  return textOf(html).split(/\s+/).filter(Boolean).length;
}

/** Up to 3 same-host pages worth reading, preferring about/contact/services/blog-type paths. */
function pickInternalPages(html: string, origin: string): string[] {
  const seen = new Set<string>();
  const re = /<a[^>]+href=["']([^"'#?]+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && seen.size < 40) {
    const href = m[1];
    if (/^(mailto:|tel:|javascript:)/i.test(href)) continue;
    try {
      const u = new URL(href, origin);
      if (u.hostname !== new URL(origin).hostname) continue;
      const path = u.pathname.replace(/\/+$/, "");
      if (!path || /\.[a-z0-9]{2,5}$/i.test(path)) continue;
      seen.add(u.origin + path);
    } catch {
      // malformed href — skip
    }
  }
  const prefer = /about|contact|service|pricing|work|portfolio|blog|news|team|story|company|approach|studio/i;
  return Array.from(seen).sort((a, b) => Number(prefer.test(b)) - Number(prefer.test(a))).slice(0, 3);
}

/** Minimal robots.txt courtesy: true only when a matching group disallows the root. */
async function robotsDisallowsAll(origin: string): Promise<boolean> {
  const res = await fetchWithTimeout(origin + "/robots.txt", 6000);
  if (!res) return false;
  const txt = res.html.toLowerCase();
  if (!txt.includes("user-agent")) return false;
  return txt
    .split(/user-agent\s*:/)
    .slice(1)
    .some((block) => {
      const ua = block.slice(0, block.indexOf("\n")).trim();
      if (ua !== "*" && !ua.includes("riversideaudit")) return false;
      return /^disallow\s*:\s*\/\s*$/m.test(block.slice(block.indexOf("\n")));
    });
}

type Psi = { perf: number; lcp: string; shot: string | null };

/** Google PageSpeed (mobile). Works keyless at low volume; PAGESPEED_API_KEY raises the quota. Null = skip. */
async function pagespeedInsights(url: string): Promise<Psi | null> {
  try {
    const u = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    u.searchParams.set("url", url);
    u.searchParams.set("strategy", "mobile");
    u.searchParams.set("category", "performance");
    if (process.env.PAGESPEED_API_KEY) u.searchParams.set("key", process.env.PAGESPEED_API_KEY);
    // Keyless runs can be slow or quota-blocked; the screenshot is worth a longer wait.
    const ms = process.env.PAGESPEED_API_KEY ? 30000 : 25000;
    const res = await fetch(u.toString(), { signal: abortAfter(ms) } as any);
    if (!res.ok) return null;
    const lh = (await (res.json() as Promise<any>))?.lighthouseResult;
    const perf = Math.round((lh?.categories?.performance?.score ?? -1) * 100);
    if (perf < 0) return null;
    const shot = lh?.audits?.["final-screenshot"]?.details?.data;
    return {
      perf,
      lcp: lh?.audits?.["largest-contentful-paint"]?.displayValue || "",
      shot: typeof shot === "string" && shot.startsWith("data:image/") ? shot : null,
    };
  } catch {
    return null;
  }
}

function scoreFromSite(
  home: { html: string; ms: number },
  extra: { url: string; html: string }[],
  psi: Psi | null,
): { scores: AuditScores; wins: string[]; homeWords: number } {
  const all = [home.html, ...extra.map((p) => p.html)];
  const lowerAll = all.map((h) => h.toLowerCase());
  const hasAny = (s: string) => lowerAll.some((l) => l.includes(s));
  const countAll = (re: RegExp) => all.reduce((n, h) => n + (h.match(re) || []).length, 0);

  // First impression is the homepage's job — brand signals stay home-only.
  const lower = lowerAll[0];
  const title = (home.html.match(/<title[^>]*>([^<]{5,120})<\/title>/i)?.[1] || "").trim();
  const desc = (home.html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']{10,300})["']/i)?.[1] || "").trim();
  const h1 = (home.html.match(/<h1[\s>]/gi) || []).length;
  const hasViewport = lower.includes("viewport");

  // Depth is the whole site's job — these aggregate across pages.
  const wordsHome = wordCount(home.html);
  const words = all.reduce((n, h) => n + wordCount(h), 0);
  const h2 = countAll(/<h2[\s>]/gi);
  const imgs = countAll(/<img[\s>]/gi);
  const altImgs = countAll(/<img[^>]+alt=["'][^"']+["']/gi);
  const hasOg = hasAny("og:");
  const hasSchema = hasAny("schema.org") || hasAny("application/ld+json");
  const hasAnalytics = hasAny("googletagmanager") || hasAny("google-analytics") || hasAny("plausible") || hasAny("fathom");
  const hasForm = all.some((h) => /<form[\s>]/i.test(h));
  const socials = ["instagram.com", "linkedin.com", "facebook.com", "x.com", "twitter.com", "youtube.com", "tiktok.com"];
  const found = socials.filter((s) => hasAny(s)).length;
  const hasCapture = hasAny("newsletter") || hasAny("subscribe") || hasForm;
  const thinInner = extra.filter((p) => wordCount(p.html) < 100).length;

  let brand = 55;
  if (title.length > 10) brand += 12;
  if (title.split(/[-|·]/).length >= 2) brand += 4;
  if (h1 === 1) brand += 10;
  else if (h1 === 0) brand -= 12;
  else brand -= 6;
  if (desc) brand += 6;
  if (hasOg) brand += 5;

  let social = 50;
  social += found * 8;
  if (hasOg) social += 6;

  let content = 52;
  if (words > 800) content += 14;
  else if (words > 400) content += 8;
  else content -= 8;
  if (extra.length >= 2) content += 6;
  else if (extra.length === 0) content -= 6;
  if (extra.length > 0 && thinInner === extra.length) content -= 8;
  if (h2 >= 3) content += 8;
  else if (h2 === 0) content -= 10;
  if (imgs >= 3) content += 5;

  let seo = 50;
  if (desc) seo += 12;
  else seo -= 10;
  if (hasViewport) seo += 8;
  else seo -= 12;
  if (imgs > 0 && altImgs >= Math.max(1, Math.floor(imgs * 0.6))) seo += 8;
  if (hasSchema) seo += 8;
  if (title.length >= 30 && title.length <= 65) seo += 5;
  if (psi) {
    if (psi.perf >= 90) seo += 10;
    else if (psi.perf < 50) seo -= 10;
  } else if (home.ms > 0 && home.ms < 1500) seo += 6;
  else if (home.ms > 4000) seo -= 8;

  let auto = 48;
  if (hasAnalytics) auto += 10;
  if (hasCapture) auto += 8;
  if (hasForm) auto += 8;
  if (hasAny("chat") || hasAny("intercom") || hasAny("crisp")) auto += 6;
  if (hasAny("hubspot") || hasAny("mailchimp") || hasAny("klaviyo") || hasAny("customer.io")) auto += 8;

  const wins: string[] = [];
  if (!desc) wins.push("Add a one-line meta description that says who this is for and what changes for them.");
  if (h1 !== 1) wins.push(h1 === 0 ? "Add a single clear H1 that states what you do." : "Keep one H1 per page; move the rest to H2.");
  if (imgs > 0 && altImgs < Math.ceil(imgs * 0.6)) wins.push("Add descriptive alt text to images so search and screen readers understand them.");
  if (!hasViewport) wins.push("Add a responsive viewport tag so the page reads well on phones.");
  if (found === 0) wins.push("Link your active social profiles in the footer so visitors can follow the thread.");
  if (!hasAnalytics) wins.push("Add lightweight analytics so you can report outcomes, not visits.");
  if (!hasCapture) wins.push("Add one simple capture — newsletter or contact form — with an automated reply.");
  if (words < 400) wins.push("Add a short proof section: who you helped, what changed, and a named testimonial.");
  if (psi?.lcp) {
    const sec = parseFloat(psi.lcp);
    if (sec > 2.5) wins.push(`Speed up your mobile load — largest content paints in ${psi.lcp}; aim under 2.5s.`);
  }
  if (extra.length === 0) wins.push("Link your other pages from the homepage — paths help visitors and search engines alike.");
  if (extra.length > 0 && thinInner === extra.length) wins.push("Give your inner pages real words: each page should make one clear point.");
  while (wins.length < 4) {
    wins.push("Repurpose your best page into three short posts this week; link each back to the page.");
    if (wins.length >= 4) break;
    wins.push("Create one follow-up email for new enquiries that sends within five minutes.");
    break;
  }

  return {
    scores: {
      brandClarity: clamp(brand),
      socialPresence: clamp(social),
      contentStrategy: clamp(content),
      seoVisibility: clamp(seo),
      automationReadiness: clamp(auto),
    },
    wins: wins.slice(0, 5),
    homeWords: wordsHome,
  };
}

/** Plain-English verdict built from the real numbers — no hype, no invented facts. */
function verdictText(scores: AuditScores, pages: number, homeWords: number, psi: Psi | null): string {
  const list = scoreList(scores);
  const avg = Math.round(list.reduce((n, x) => n + x.value, 0) / list.length);
  const sorted = [...list].sort((a, b) => b.value - a.value);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const parts: string[] = [];
  parts.push(
    avg >= 75
      ? `Solid foundation — ${avg}/100 overall.`
      : avg >= 55
        ? `A workable picture — ${avg}/100 overall, with clear gaps.`
        : `Real room to improve — ${avg}/100 overall.`,
  );
  parts.push(`Your strongest card is ${best.label} (${best.value}/100); ${worst.label} is the soft spot at ${worst.value}/100 — start there.`);
  if (psi) parts.push(`Google's PageSpeed puts your mobile performance at ${psi.perf}/100.`);
  if (pages > 1) parts.push(`We read ${pages} pages, so this covers more than your homepage.`);
  else parts.push("This read is homepage-only — link more pages from it so visitors (and this audit) can go deeper.");
  if (homeWords < 60) {
    parts.push("Worth knowing: your homepage delivers very little text without JavaScript — some visitors and search engines will see a near-empty page.");
  }
  parts.push("Automated first look at public pages. For a full review, start a project and we read the whole funnel.");
  return parts.join(" ");
}

async function refineWithOpenAI(input: string, base: { scores: AuditScores; wins: string[] }): Promise<typeof base | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  // Any OpenAI-compatible endpoint works: Gemini AI Studio, Groq, OpenRouter.
  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          { role: "system", content: "You audit marketing in plain, specific language. No hype. Return JSON only." },
          {
            role: "user",
            content: `Audit "${input}". Base scores: ${JSON.stringify(base.scores)}. Base wins: ${base.wins.join(" | ")}. Return JSON {"scores":{"brandClarity":n,"socialPresence":n,"contentStrategy":n,"seoVisibility":n,"automationReadiness":n},"quickWins":[5 strings]}. Keep scores 5-98 and close to base unless clearly wrong.`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content || "";
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    const parsed = JSON.parse(m[0]);
    return { scores: parsed.scores, wins: parsed.quickWins };
  } catch {
    return null;
  }
}

/* Recommendations and next steps when Claude is unavailable: picked from the
   weakest scores first, so every report still has a plan, not just quick wins. */
const PLAN: Record<keyof AuditScores, { rec: string; step: string }> = {
  brandClarity: {
    rec: "Sharpen your positioning: one line above the fold that says who you help, what you offer and why you, repeated across every channel.",
    step: "Rewrite your homepage headline and main button around the one result your best customers want.",
  },
  socialPresence: {
    rec: "Build a steady social rhythm on the one or two platforms your buyers use, with links to them from your site header and footer.",
    step: "Choose your two main social platforms and plan four weeks of posts in advance.",
  },
  contentStrategy: {
    rec: "Publish proof: case studies, client results and testimonials that show the change you create, not only what you do.",
    step: "Write up your three strongest client results as short case studies with numbers.",
  },
  seoVisibility: {
    rec: "Give every key page a unique title, meta description and one clear H1 built around the terms your customers search.",
    step: "List your ten most important search terms and map each one to a page on your site.",
  },
  automationReadiness: {
    rec: "Capture and follow up every lead automatically: a short enquiry form, an instant reply email and a simple CRM pipeline.",
    step: "Set up an instant auto-reply and a follow-up email for every enquiry form on your site.",
  },
};

function planFromScores(scores: AuditScores): { recommendations: string[]; nextSteps: string[] } {
  const order = (Object.keys(PLAN) as (keyof AuditScores)[]).sort((a, b) => scores[a] - scores[b]);
  return {
    recommendations: order.map((k) => PLAN[k].rec),
    nextSteps: [...order.slice(0, 3).map((k) => PLAN[k].step), "Book a strategy call with Riverside to turn this report into a 90-day plan."],
  };
}

/** LinkedIn / Instagram: scored only from the screenshots the visitor gives us. */
async function runProfileAudit(input: string, platform: Exclude<Platform, "website">, shots: Shot[]): Promise<AuditResult> {
  const start = Date.now();
  const name = PLATFORM_NAMES[platform];
  const handle = profileHandle(input, platform);
  if (!handle) throw new Error(`Enter your ${name} profile link or name.`);
  if (!shots.length) throw new Error(`Add at least one screenshot of your ${name} profile, so we score what is really there.`);

  const ai = await aiProfileAudit({ platform, handle, shots });
  if (ai?.isProfile === false) {
    throw new Error(`We could not see a ${name} profile in those screenshots. Open your profile, take a clear screenshot of the top, and try again.`);
  }
  if (!ai || ai.quickWins.length < 3) {
    throw new Error("The profile audit is not available right now. Try again in a few minutes. We never show a made-up score.");
  }
  const plan = planFromScores(ai.scores);
  return {
    platform,
    input: `${name}: ${handle}`,
    normalized: `${platform}.com/${handle}`,
    scores: ai.scores,
    quickWins: ai.quickWins,
    notes: `${ai.summary} Read by AI from ${shots.length === 1 ? "1 screenshot" : `${shots.length} screenshots`} of your ${name} profile.`,
    fetched: true,
    durationMs: Date.now() - start,
    design: ai.design,
    recommendations: ai.recommendations.length >= 3 ? ai.recommendations : plan.recommendations,
    nextSteps: ai.nextSteps.length >= 2 ? ai.nextSteps : plan.nextSteps,
    brand: ai.brand,
  };
}

export async function runAudit(input: string, opts: { platform?: Platform; shots?: Shot[] } = {}): Promise<AuditResult> {
  const platform = detectPlatform(input) || opts.platform || "website";
  if (platform !== "website") return runProfileAudit(input, platform, opts.shots || []);

  const start = Date.now();
  const normalized = normalizeInput(input);
  if (!normalized) throw new Error("Enter a website like yourbrand.com.");
  if (normalized.startsWith("@")) throw new Error("That looks like a social handle. Choose LinkedIn or Instagram above to audit a profile.");

  const homeUrl = "https://" + normalized;
  let origin = homeUrl;
  try {
    origin = new URL(homeUrl).origin;
  } catch {
    // normalizeInput guarantees a parseable host; fall back to the raw string
  }

  const [home, psi, blocked] = await Promise.all([
    fetchWithTimeout(normalized),
    pagespeedInsights(homeUrl).catch(() => null),
    robotsDisallowsAll(origin).catch(() => false),
  ]);
  if (!home) {
    throw new Error("We could not read that site. Check the address and try again — we never show a made-up score.");
  }

  // JS-only site: no title and near-zero text means we'd be scoring an empty shell.
  const wordsHome = wordCount(home.html);
  if (!/<title[^>]*>[^<]{5,}<\/title>/i.test(home.html) && wordsHome < 30) {
    throw new Error("This site renders with JavaScript only, so we can't read it fairly. Try a specific page, or email us for a manual review — we never show a made-up score.");
  }

  const extraUrls = blocked ? [] : pickInternalPages(home.html, origin);
  const settled = await Promise.allSettled(extraUrls.map((u) => fetchWithTimeout(u, 9000)));
  const extra = settled.flatMap((r) => (r.status === "fulfilled" && r.value ? [{ url: r.value.finalUrl, html: r.value.html }] : []));

  const base = scoreFromSite(home, extra, psi);
  const ai = await aiAudit({
    url: home.finalUrl || homeUrl,
    html: home.html,
    extraPages: extra,
    screenshot: psi?.shot ?? null,
    base: base.scores,
    psiPerf: psi?.perf ?? null,
  });
  if (ai && ai.quickWins.length >= 3) {
    return {
      platform,
      input: input.trim(),
      normalized: home.finalUrl || normalized,
      scores: ai.scores,
      quickWins: ai.quickWins,
      notes: `${ai.summary} Read by AI from ${1 + extra.length} page${extra.length ? "s" : ""}${psi?.shot ? " and a phone screenshot" : ""}. For a full review, start a project and we read the whole funnel.`,
      fetched: true,
      durationMs: Date.now() - start,
      design: ai.design,
      recommendations: ai.recommendations.length >= 3 ? ai.recommendations : planFromScores(ai.scores).recommendations,
      nextSteps: ai.nextSteps.length >= 2 ? ai.nextSteps : planFromScores(ai.scores).nextSteps,
      brand: ai.brand,
    };
  }
  const refined = await refineWithOpenAI(input.trim(), base);
  const final = refined ?? base;
  return {
    platform,
    input: input.trim(),
    normalized: home.finalUrl || normalized,
    scores: final.scores,
    quickWins: final.wins.slice(0, 5),
    notes: verdictText(final.scores, 1 + extra.length, wordsHome, psi),
    ...planFromScores(final.scores),
    fetched: true,
    durationMs: Date.now() - start,
  };
}

export function scoreList(scores: AuditScores): { label: string; value: number }[] {
  return [
    { label: CATEGORIES[0], value: scores.brandClarity },
    { label: CATEGORIES[1], value: scores.socialPresence },
    { label: CATEGORIES[2], value: scores.contentStrategy },
    { label: CATEGORIES[3], value: scores.seoVisibility },
    { label: CATEGORIES[4], value: scores.automationReadiness },
  ];
}
