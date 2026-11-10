"use client";
import { useEffect, useState } from "react";

const SCORE_LABELS: Record<string, string> = {
  brandClarity: "Brand Clarity",
  socialPresence: "Social Presence",
  contentStrategy: "Content Strategy",
  seoVisibility: "SEO Visibility",
  automationReadiness: "Automation Readiness",
};

export default function AuditAdmin() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch("/api/admin/audits").then((r) => r.json()).then(setData).catch(() => null);
  }, []);
  if (!data) return <p>Loading…</p>;  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>AI Audit</h1>
      <div className="admin-grid">
        <div className="admin-card"><h3>Today</h3><p className="metric">{data.todayCount}</p></div>
        <div className="admin-card"><h3>Total</h3><p className="metric">{data.total}</p></div>
        <div className="admin-card"><h3>Limits</h3><p>Edit daily and per-visitor limits in <a href="/admin/settings">Settings</a>.</p></div>
      </div>
      {(data.items || []).slice(0, 30).map((a: any) => (
        <div className="admin-card" key={a.id}>
          <strong>{a.input}</strong> · <span style={{ color: "var(--muted)" }}>{new Date(a.createdAt).toLocaleString()}</span>
          {a.email ? <p style={{ fontSize: 14, color: "var(--muted)" }}>Requested report: {a.email}</p> : null}
          {a.scores && typeof a.scores === "object" ? (
            <div className="score-chips">
              {Object.entries(a.scores).map(([k, v]) => (
                <span className="score-chip" key={k}>{SCORE_LABELS[k] || k} <b>{String(v)}</b></span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 14 }}>Scores: {JSON.stringify(a.scores)}</p>
          )}
          <ol>{(a.quickWins || []).map((w: string, i: number) => <li key={i}>{w}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}
