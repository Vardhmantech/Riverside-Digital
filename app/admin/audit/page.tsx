"use client";
import { useEffect, useState } from "react";

export default function AuditAdmin() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch("/api/admin/audits").then((r) => r.json()).then(setData).catch(() => null);
  }, []);
  if (!data) return <p>Loading…</p>;
  return (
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
          <p style={{ fontSize: 14 }}>Scores: {JSON.stringify(a.scores)} {a.email ? `· ${a.email}` : ""}</p>
          <ol>{(a.quickWins || []).map((w: string, i: number) => <li key={i}>{w}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}
