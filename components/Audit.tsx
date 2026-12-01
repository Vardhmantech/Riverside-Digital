"use client";
import { useState } from "react";
import { ScoreBars } from "./Chrome";

type Scores = {
  brandClarity: number;
  socialPresence: number;
  contentStrategy: number;
  seoVisibility: number;
  automationReadiness: number;
};

const LABELS: [keyof Scores, string][] = [
  ["brandClarity", "Brand Clarity"],
  ["socialPresence", "Social Presence"],
  ["contentStrategy", "Content Strategy"],
  ["seoVisibility", "SEO Visibility"],
  ["automationReadiness", "Automation Readiness"],
];

export function AuditForm({ compact = false }: { compact?: boolean }) {
  const [input, setInput] = useState("");
  const [email, setEmail] = useState("");
  const [wantEmail, setWantEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    scores: Scores;
    quickWins: string[];
    notes: string;
    design?: { area: string; score: number; note: string }[];
  } | null>(null);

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
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Audit failed. Try again in a minute.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={submit} aria-label="Free AI audit form">
        <div className="field">
          <label htmlFor={compact ? "af-input-c" : "af-input"}>Website or social handle</label>
          <input
            id={compact ? "af-input-c" : "af-input"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="yourbrand.com or @yourbrand"
            autoComplete="url"
          />
          <p className="help">Enter a website like yourbrand.com or a handle like @yourbrand.</p>
        </div>
        <div className="field">
          <label style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={wantEmail}
              onChange={(e) => setWantEmail(e.target.checked)}
              style={{ width: 20, height: 20 }}
            />
            Email me this report
          </label>
          {wantEmail && (
            <input
              aria-label="Email for report"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              style={{ marginTop: 10 }}
            />
          )}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" type="submit" disabled={loading}>
          {loading ? "Running audit… about 60 seconds" : "Run My Free AI Audit"}
        </button>
        <p className="help" style={{ fontSize: 14, color: "var(--muted)", marginTop: 10 }}>
          Automated first look. We store your input and scores; delete on request.
        </p>
      </form>

      {result && (
        <div className="audit-panel mt" role="status" aria-live="polite">
          <h3>Your audit</h3>
          <ScoreBars scores={LABELS.map(([k, label]) => ({ label, value: result.scores[k] }))} />
          {result.design && result.design.length > 0 && (
            <>
              <h4 style={{ color: "#fff", margin: "18px 0 8px" }}>Design read</h4>
              <ul className="audit-design">
                {result.design.map((d) => (
                  <li key={d.area}>
                    <span className="audit-design__head">
                      <strong>{d.area}</strong>
                      <span className="audit-design__score">{d.score}/100</span>
                    </span>
                    <span className="audit-design__note">{d.note}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h4 style={{ color: "#fff", margin: "18px 0 8px" }}>Quick wins</h4>
          <ol style={{ margin: "0 0 8px", paddingLeft: 20 }}>
            {result.quickWins.map((w, i) => (
              <li key={i} style={{ margin: "6px 0" }}>{w}</li>
            ))}
          </ol>
          <p style={{ color: "#bfd6ec", fontSize: 14 }}>{result.notes}</p>
          <div className="row mt">
            <a href="/contact" className="btn primary small">Start a project</a>
          </div>
        </div>
      )}
    </div>
  );
}

export function AuditPreview({ scores }: { scores: number[] }) {
  const labels = ["Brand Clarity", "Social Presence", "Content Strategy", "SEO Visibility", "Automation Readiness"];
  return (
    <div className="audit-panel" aria-label="Sample audit preview">
      <h3>Live preview</h3>
      <ScoreBars scores={labels.map((label, i) => ({ label, value: scores[i] ?? 65 }))} />
      <p style={{ color: "#bfd6ec", fontSize: 14, marginBottom: 0 }}>Sample scores. Run the audit for your own numbers.</p>
    </div>
  );
}
