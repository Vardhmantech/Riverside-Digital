"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch("/api/admin/dashboard").then((r) => r.json()).then(setData).catch(() => null);
  }, []);
  if (!data) return <p>Loading…</p>;
  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Dashboard</h1>
      <div className="admin-grid">
        <div className="admin-card"><h3>New leads</h3><p className="metric">{data.newLeads}</p><p><Link href="/admin/leads">Open leads →</Link></p></div>
        <div className="admin-card"><h3>Audits today</h3><p className="metric">{data.auditsToday}</p><p><Link href="/admin/audit">Past audits →</Link></p></div>
        <div className="admin-card"><h3>Portfolio items</h3><p className="metric">{data.portfolioCount}</p><p><Link href="/admin/portfolio">Edit portfolio →</Link></p></div>
        <div className="admin-card"><h3>Services</h3><p className="metric">{data.servicesCount}</p><p><Link href="/admin/services">Edit services →</Link></p></div>
      </div>
      <div className="admin-card">
        <h3>Latest leads</h3>
        {(data.recentLeads || []).length === 0 && <p style={{ color: "var(--muted)" }}>No leads yet. Share the contact page to get the river flowing.</p>}
        <ul>
          {(data.recentLeads || []).map((l: any) => (
            <li key={l.id}>{l.type} · {l.name || l.email} · {l.email} · {l.status}</li>
          ))}
        </ul>
      </div>
      <div className="admin-card">
        <h3>Quick links</h3>
        <p><Link href="/admin/pages">Edit page text →</Link> · <Link href="/admin/media">Upload images →</Link> · <Link href="/admin/settings">Settings →</Link></p>
      </div>
    </div>
  );
}
