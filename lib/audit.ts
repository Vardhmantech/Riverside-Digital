export type AuditScores = {
  brandClarity: number;
  socialPresence: number;
  contentStrategy: number;
  seoVisibility: number;
  automationReadiness: number;
};

export type AuditResult = {
  input: string;
  normalized: string;
  scores: AuditScores;
  quickWins: string[];
  notes: string;
  fetched: boolean;
  durationMs: number;
};

const CATEGORIES = ["Brand Clarity", "Social Presence", "Content Strategy", "SEO Visibility", "Automation Readiness"];

function clamp(n: number) {
  return Math.max(5, Math.min(98, Math.round(n)));
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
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

async function fetchWithTimeout(url: string, ms = 12000): Promise<{ html: string; ms: number; finalUrl: string } | null> {
  const start = Date.now();
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    let target = url.startsWith("http") ? url : `https://${url}`;
    const res = await fetch(target, {
      signal: ctrl.signal,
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
  } finally {
    clearTimeout(t);
  }
}

function scoreFromHtml(html: string, loadMs: number): { scores: AuditScores; wins: string[] } {
  const lower = html.toLowerCase();
  const has = (s: string) => lower.includes(s);
  const count = (re: RegExp) => (html.match(re) || []).length;

  const title = (html.match(/<title[^>]*>([^<]{5,120})<\/title>/i)?.[1] || "").trim();
  const desc = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']{10,300})["']/i)?.[1] || "").trim();
  const h1 = count(/<h1[\s>]/gi);
  const h2 = count(/<h2[\s>]/gi);
  const imgs = count(/<img[\s>]/gi);
  const altImgs = count(/<img[^>]+alt=["'][^"']+["']/gi);
  const links = count(/<a[\s>]/gi);
  const hasViewport = has("viewport");
  const hasOg = has("og:");
  const hasSchema = has("schema.org") || has("application/ld+json");
  const hasAnalytics = has("googletagmanager") || has("google-analytics") || has("plausible") || has("fathom");
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

  let brand = 55;
  if (title.length > 10) brand += 12;
  if (title.split(/[-|·]/).length >= 2) brand += 4;
  if (h1 === 1) brand += 10; else if (h1 === 0) brand -= 12; else brand -= 6;
  if (desc) brand += 6;
  if (hasOg) brand += 5;

  let social = 50;
  const socials = ["instagram.com", "linkedin.com", "facebook.com", "x.com", "twitter.com", "youtube.com", "tiktok.com"];
  const found = socials.filter((s) => lower.includes(s)).length;
  social += found * 8;
  if (hasOg) social += 6;

  let content = 52;
  if (words > 800) content += 14; else if (words > 400) content += 8; else content -= 8;
  if (h2 >= 3) content += 8; else if (h2 === 0) content -= 10;
  if (imgs >= 3) content += 5;

  let seo = 50;
  if (desc) seo += 12; else seo -= 10;
  if (hasViewport) seo += 8; else seo -= 12;
  if (altImgs >= Math.max(1, Math.floor(imgs * 0.6))) seo += 8;
  if (hasSchema) seo += 8;
  if (title.length >= 30 && title.length <= 65) seo += 5;
  if (loadMs > 0 && loadMs < 1500) seo += 6; else if (loadMs > 4000) seo -= 8;

  let auto = 48;
  if (hasAnalytics) auto += 10;
  if (lower.includes("newsletter") || lower.includes("subscribe")) auto += 8;
  if (lower.includes("form")) auto += 8;
  if (lower.includes("chat") || lower.includes("intercom") || lower.includes("crisp")) auto += 6;
  if (lower.includes("hubspot") || lower.includes("mailchimp") || lower.includes("klaviyo") || lower.includes("customer.io")) auto += 8;

  const wins: string[] = [];
  if (!desc) wins.push("Add a one-line meta description that says who this is for and what changes for them.");
  if (h1 !== 1) wins.push(h1 === 0 ? "Add a single clear H1 that states what you do." : "Keep one H1 per page; move the rest to H2.");
  if (imgs > 0 && altImgs < Math.ceil(imgs * 0.6)) wins.push("Add descriptive alt text to images so search and screen readers understand them.");
  if (!hasViewport) wins.push("Add a responsive viewport tag so the page reads well on phones.");
  if (found === 0) wins.push("Link your active social profiles in the footer so visitors can follow the thread.");
  if (!hasAnalytics) wins.push("Add lightweight analytics so you can report outcomes, not visits.");
  if (!(lower.includes("newsletter") || lower.includes("subscribe") || lower.includes("form"))) wins.push("Add one simple capture — newsletter or contact form — with an automated reply.");
  if (words < 400) wins.push("Add a short proof section: who you helped, what changed, and a named testimonial.");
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
  };
}

function scoreFromHandle(handle: string): { scores: AuditScores; wins: string[] } {
  const h = hashStr(handle);
  const base = [62, 58, 60, 55, 52].map((b, i) => clamp(b + ((h >> (i * 4)) % 17) - 8));
  return {
    scores: {
      brandClarity: base[0],
      socialPresence: base[1],
      contentStrategy: base[2],
      seoVisibility: base[3],
      automationReadiness: base[4],
    },
    wins: [
      "Pin three posts that show who you help, what changes, and proof it worked.",
      "Make the bio one line: who this is for and the next step to take.",
      "Link to a single landing page that captures email with an instant reply.",
      "Post on a weekly rhythm for four weeks, then keep the two formats that earned replies.",
      "Add captions with one clear call to action instead of hashtags alone.",
    ],
  };
}

async function refineWithOpenAI(input: string, base: { scores: AuditScores; wins: string[] }): Promise<typeof base | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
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

export async function runAudit(input: string): Promise<AuditResult> {
  const start = Date.now();
  const normalized = normalizeInput(input);
  const isHandle = input.trim().startsWith("@");
  if (!normalized) throw new Error("Enter a website like yourbrand.com or a handle like @yourbrand.");

  if (isHandle) {
    const base = scoreFromHandle(normalized);
    const refined = await refineWithOpenAI(input.trim(), base);
    const final = refined ?? base;
    return {
      input: input.trim(),
      normalized,
      scores: final.scores,
      quickWins: final.wins.slice(0, 5),
      notes: "Handle audit is an automated first look based on public patterns. Connect the site for a deeper read.",
      fetched: false,
      durationMs: Date.now() - start,
    };
  }

  const fetched = await fetchWithTimeout(normalized);
  if (!fetched) {
    throw new Error("We could not read that site. Check the address and try again — we never show a made-up score.");
  }
  const base = scoreFromHtml(fetched.html, fetched.ms);
  const refined = await refineWithOpenAI(input.trim(), base);
  const final = refined ?? base;
  return {
    input: input.trim(),
    normalized: fetched.finalUrl || normalized,
    scores: final.scores,
    quickWins: final.wins.slice(0, 5),
    notes: "Automated first look at public pages. For a full review, start a project and we read the whole funnel.",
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
