"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_SHOTS, PLATFORM_NAMES, detectPlatform, profileHandle, type Platform } from "@/lib/social";

type Scores = {
  brandClarity: number;
  socialPresence: number;
  contentStrategy: number;
  seoVisibility: number;
  automationReadiness: number;
};

type Brand = { name: string; offer: string; audience: string; voice: string; palette: string[] };

type Result = {
  platform?: Platform;
  scores: Scores;
  quickWins: string[];
  notes: string;
  design?: { area: string; score: number; note: string }[];
  recommendations?: string[];
  nextSteps?: string[];
  brand?: Brand | null;
};

const LABELS: [keyof Scores, string][] = [
  ["brandClarity", "Brand Clarity"],
  ["socialPresence", "Social Presence"],
  ["contentStrategy", "Content Strategy"],
  ["seoVisibility", "SEO Visibility"],
  ["automationReadiness", "Automation Readiness"],
];

// Shown in turn while the audit runs (it takes up to a minute).
const SITE_STAGES = ["Opening your site…", "Reading your pages…", "Checking colours and fonts…", "Looking at the phone view…", "Scoring and writing your plan…"];
const PROFILE_STAGES = ["Opening your screenshots…", "Reading your bio and headline…", "Looking at your posts and colours…", "Scoring and writing your plan…"];

const PLATFORMS = Object.keys(PLATFORM_NAMES) as Platform[];
const FIELDS: Record<Platform, { label: string; placeholder: string; help: string; empty: string }> = {
  website: {
    label: "Your website",
    placeholder: "yourbrand.com",
    help: "We read your homepage and a few inner pages, your colours, fonts and phone view.",
    empty: "Enter a website like yourbrand.com.",
  },
  linkedin: {
    label: "Your LinkedIn page or profile",
    placeholder: "linkedin.com/company/yourbrand",
    help: "Best results: 1. the top of your page, 2. the About section, 3. your recent posts.",
    empty: "Enter your LinkedIn link or page name.",
  },
  instagram: {
    label: "Your Instagram profile",
    placeholder: "@yourbrand",
    help: "Best results: 1. your bio and highlights, 2. your post grid, 3. one recent post or reel.",
    empty: "Enter your Instagram handle, like @yourbrand.",
  },
};

/** Phone screenshots are big: shrink to 1600px JPEG in the browser before sending. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const tone = (n: number) => (n >= 75 ? "good" : n >= 50 ? "fair" : "weak");

export function AuditForm() {
  const [platform, setPlatform] = useState<Platform>("website");
  const [shots, setShots] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [input, setInput] = useState("");
  const [email, setEmail] = useState("");
  const [wantEmail, setWantEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [site, setSite] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const field = FIELDS[platform];
  const social = platform !== "website";
  const stages = social ? PROFILE_STAGES : SITE_STAGES;

  useEffect(() => {
    if (!loading) return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, stages.length - 1)), 9000);
    return () => clearInterval(t);
  }, [loading, stages.length]);

  useEffect(() => {
    const el = reportRef.current;
    if (!result || !el) return;
    // Bring the report up under the navbar; window scroll (the page has no inner scroller).
    const reduced = document.documentElement.classList.contains("zf-reduced");
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 96, behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  }, [result]);

  function choose(next: Platform) {
    if (next === platform) return;
    setPlatform(next);
    setShots([]);
    setError("");
  }

  function typeInput(value: string) {
    setInput(value);
    const found = detectPlatform(value);
    if (found) choose(found); // a pasted profile link opens the right tab
  }

  async function addFiles(files: Iterable<File> | null | undefined) {
    const images = Array.from(files || []).filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    setError("");
    try {
      const added = await Promise.all(images.slice(0, MAX_SHOTS).map(shrink));
      setShots((now) => [...now, ...added].slice(0, MAX_SHOTS));
    } catch {
      setError("We could not open that image. Use a JPG, PNG or WebP screenshot.");
    }
  }

  // Ctrl+V anywhere on the page adds a copied screenshot.
  useEffect(() => {
    if (!social || loading) return;
    const onPaste = (e: ClipboardEvent) => {
      if (e.clipboardData?.files.length) addFiles(e.clipboardData.files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [social, loading]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (input.trim().length < 3 || (social && !profileHandle(input, platform))) {
      setError(field.empty);
      return;
    }
    if (social && !shots.length) {
      setError(`Add at least one screenshot of your ${PLATFORM_NAMES[platform]} profile.`);
      return;
    }
    if (wantEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email like you@company.com to receive the report.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim(), platform, shots: social ? shots : undefined, email: wantEmail ? email : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Audit failed.");
      setSite(social ? profileHandle(input, platform).replace(/^(company|in|school|showcase)\//, "") : input.trim());
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Audit failed. Try again in a minute.");
    } finally {
      setLoading(false);
    }
  }

  const runButton = (
    <button className="btn primary zf-af__go" type="submit" disabled={loading}>
      {loading ? "Running…" : "Run My Free AI Audit"} <span aria-hidden="true">→</span>
    </button>
  );

  return (
    <>
      <div className="card zf-audit-formcard" data-reveal>
        <form onSubmit={submit} aria-label="Free AI audit form" className="zf-af">
          <fieldset className="zf-af__tabs" disabled={loading}>
            <legend>What should we audit?</legend>
            {PLATFORMS.map((p) => (
              <label key={p} className={p === platform ? "is-on" : undefined}>
                <input type="radio" name="af-platform" value={p} checked={p === platform} onChange={() => { choose(p); setInput(""); }} />
                <PlatformIco kind={p} />
                {PLATFORM_NAMES[p]}
              </label>
            ))}
          </fieldset>
          <div className="field zf-af__site">
            <label htmlFor="af-input">{field.label}</label>
            <div className="zf-af__row">
              <input
                id="af-input"
                value={input}
                onChange={(e) => typeInput(e.target.value)}
                placeholder={field.placeholder}
                autoComplete={social ? "off" : "url"}
                autoCapitalize="none"
              />
              {social ? null : runButton}
            </div>
            {social ? null : <p className="help">{field.help}</p>}
          </div>
          {social ? (
            <div className="field zf-af__shots">
              <span className="zf-af__shotlabel" id="af-shots">Screenshots of your profile ({shots.length}/{MAX_SHOTS})</span>
              <div
                className={`zf-af__drop${dragging ? " is-over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); if (!loading) addFiles(e.dataTransfer.files); }}
              >
                {shots.map((src, n) => (
                  <span className="zf-af__thumb" key={n}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Screenshot ${n + 1}`} />
                    <button type="button" disabled={loading} onClick={() => setShots((now) => now.filter((_, k) => k !== n))} aria-label={`Remove screenshot ${n + 1}`}>×</button>
                  </span>
                ))}
                {shots.length < MAX_SHOTS ? (
                  <button type="button" className="zf-af__add" disabled={loading} onClick={() => fileRef.current?.click()} aria-describedby="af-shots af-shothelp">
                    <b>+ Add screenshots</b>
                    <small>Choose, drop or paste images</small>
                  </button>
                ) : null}
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const picked = Array.from(e.target.files || []); e.target.value = ""; addFiles(picked); }} />
              </div>
              <p className="help" id="af-shothelp">{field.help} {PLATFORM_NAMES[platform]} does not let tools read profiles, so we score exactly what you show us. We do not save your screenshots.</p>
            </div>
          ) : null}
          <div className="field zf-af__email">
            <label className="zf-af__check">
              <input type="checkbox" checked={wantEmail} onChange={(e) => setWantEmail(e.target.checked)} />
              Email me this report
            </label>
            {wantEmail && (
              <input
                aria-label="Email for report"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            )}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {social ? <div className="zf-af__run">{runButton}</div> : null}
          {loading && (
            <p className="zf-af__stage" role="status" aria-live="polite">
              <span className="zf-af__spin" aria-hidden="true" /> {stages[stage]} <span className="zf-af__time">about 60 seconds</span>
            </p>
          )}
          <p className="zf-af__fine">Automated first look. We store your input and scores; delete on request.</p>
        </form>
      </div>

      {result && <Report result={result} site={site} reportRef={reportRef} />}
    </>
  );
}

function Report({ result, site, reportRef }: { result: Result; site: string; reportRef: React.RefObject<HTMLDivElement> }) {
  const { brand } = result;
  const social = result.platform === "linkedin" || result.platform === "instagram";
  const overall = Math.round(LABELS.reduce((sum, [k]) => sum + (result.scores[k] || 0), 0) / LABELS.length);
  const recs = result.recommendations || [];
  const steps = result.nextSteps || [];

  return (
    <div className="zf-report" ref={reportRef} role="region" aria-label="Your audit report" tabIndex={-1}>
      <header className="zf-report__head">
        <div className="zf-report__id">
          <p className="zf-report__kicker">Your {social ? `${PLATFORM_NAMES[result.platform!]} ` : ""}AI audit</p>
          <h3 className="zf-report__name">{brand?.name || site}</h3>
          {brand?.name ? <p className="zf-report__site">{site}</p> : null}
          <p className="zf-report__summary">{result.notes}</p>
          {brand ? (
            <dl className="zf-report__facts">
              {brand.offer ? <div><dt>Offer</dt><dd>{brand.offer}</dd></div> : null}
              {brand.audience ? <div><dt>Audience</dt><dd>{brand.audience}</dd></div> : null}
              {brand.voice ? <div><dt>Voice</dt><dd>{brand.voice}</dd></div> : null}
            </dl>
          ) : null}
          {brand?.palette?.length ? (
            <div className="zf-report__palette" aria-label="Brand colours found">
              {brand.palette.map((c) => (
                <span key={c} className="zf-report__swatch">
                  <i style={{ background: c }} aria-hidden="true" />
                  {c.toUpperCase()}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className={`zf-report__overall is-${tone(overall)}`} role="img" aria-label={`Overall score ${overall} out of 100`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" className="track" />
            <circle cx="60" cy="60" r="52" className="arc" style={{ strokeDasharray: `${(overall / 100) * 326.7} 326.7` }} />
          </svg>
          <span><b>{overall}</b>/100</span>
          <small>Overall</small>
        </div>
      </header>

      <ul className="zf-report__scores">
        {LABELS.map(([k, label]) => (
          <li key={k} className={`is-${tone(result.scores[k])}`}>
            <span className="zf-report__label">{label}</span>
            <span className="zf-report__val">{result.scores[k]}</span>
            <span className="zf-report__bar" aria-hidden="true"><i style={{ width: `${result.scores[k]}%` }} /></span>
          </li>
        ))}
      </ul>

      {result.design && result.design.length > 0 ? (
        <section className="zf-report__card zf-report__design">
          <h4><Ico kind="eye" />{social ? "Profile read" : "Design read"}</h4>
          <ul>
            {result.design.map((d) => (
              <li key={d.area} className={`is-${tone(d.score)}`}>
                <span className="zf-report__dhead"><strong>{d.area}</strong><span>{d.score}/100</span></span>
                <span className="zf-report__note">{d.note}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className={recs.length ? "zf-report__pair" : "zf-report__solo"}>
        {recs.length ? (
          <section className="zf-report__card">
            <h4><Ico kind="bulb" />Recommendations</h4>
            <List items={recs} />
          </section>
        ) : null}
        <section className="zf-report__card zf-report__card--dark">
          <h4><Ico kind="rocket" />Quick wins</h4>
          <List items={result.quickWins} />
        </section>
      </div>

      {steps.length ? (
        <section className="zf-report__card zf-report__steps">
          <h4><Ico kind="check" />Next steps</h4>
          <ol>
            {steps.map((s, i) => (
              <li key={i}><span className="zf-report__n" aria-hidden="true">{i + 1}</span>{s}</li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="zf-report__cta">
        <p><strong>Want us to put this plan to work?</strong> A short call, a clear plan, and a start date within two weeks.</p>
        <a href="/contact" className="zf-btn">Start a project <span className="zf-arrow" aria-hidden="true">→</span></a>
      </div>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="zf-report__list">
      {items.map((w, i) => <li key={i}>{w}</li>)}
    </ul>
  );
}

function PlatformIco({ kind }: { kind: Platform }) {
  const paths: Record<Platform, ReactNode> = {
    website: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
    linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M12 13c0-2.6 4-2.6 4 0v3" /></>,
    instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.8" /><path d="M16.8 7.2v.01" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

function Ico({ kind }: { kind: "bulb" | "rocket" | "check" | "eye" }) {
  const paths: Record<string, ReactNode> = {
    bulb: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></>,
    rocket: <><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" /><path d="M9 15l-3-3c1-4 4-8 12-9-1 8-5 11-9 12Z" /><circle cx="14.5" cy="9.5" r="1.5" /></>,
    check: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="m8 12 3 3 5-6" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  };
  return (
    <svg className="zf-report__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}
