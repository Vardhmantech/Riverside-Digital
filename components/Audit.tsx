"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Scores = {
  brandClarity: number;
  socialPresence: number;
  contentStrategy: number;
  seoVisibility: number;
  automationReadiness: number;
};

type Brand = { name: string; offer: string; audience: string; voice: string; palette: string[] };

type Result = {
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
const STAGES = ["Opening your site…", "Reading your pages…", "Checking colours and fonts…", "Looking at the phone view…", "Scoring and writing your plan…"];

const tone = (n: number) => (n >= 75 ? "good" : n >= 50 ? "fair" : "weak");

export function AuditForm() {
  const [input, setInput] = useState("");
  const [email, setEmail] = useState("");
  const [wantEmail, setWantEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [site, setSite] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading) return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 9000);
    return () => clearInterval(t);
  }, [loading]);

  useEffect(() => {
    const el = reportRef.current;
    if (!result || !el) return;
    // Bring the report up under the navbar; window scroll (the page has no inner scroller).
    const reduced = document.documentElement.classList.contains("zf-reduced");
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 96, behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  }, [result]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (input.trim().length < 3) {
      setError("Enter a website like yourbrand.com or a handle like @yourbrand.");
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
        body: JSON.stringify({ input: input.trim(), email: wantEmail ? email : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit failed.");
      setSite(input.trim());
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Audit failed. Try again in a minute.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="card zf-audit-formcard" data-reveal>
        <form onSubmit={submit} aria-label="Free AI audit form" className="zf-af">
          <div className="field zf-af__site">
            <label htmlFor="af-input">Website or social handle</label>
            <div className="zf-af__row">
              <input
                id="af-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="yourbrand.com or @yourbrand"
                autoComplete="url"
              />
              <button className="btn primary zf-af__go" type="submit" disabled={loading}>
                {loading ? "Running…" : "Run My Free AI Audit"} <span aria-hidden="true">→</span>
              </button>
            </div>
            <p className="help">We read your homepage and a few inner pages, your colours, fonts and phone view.</p>
          </div>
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
          {loading && (
            <p className="zf-af__stage" role="status" aria-live="polite">
              <span className="zf-af__spin" aria-hidden="true" /> {STAGES[stage]} <span className="zf-af__time">about 60 seconds</span>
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
  const overall = Math.round(LABELS.reduce((sum, [k]) => sum + (result.scores[k] || 0), 0) / LABELS.length);
  const recs = result.recommendations || [];
  const steps = result.nextSteps || [];

  return (
    <div className="zf-report" ref={reportRef} role="region" aria-label="Your audit report" tabIndex={-1}>
      <header className="zf-report__head">
        <div className="zf-report__id">
          <p className="zf-report__kicker">Your AI audit</p>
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
          <h4><Ico kind="eye" />Design read</h4>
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
