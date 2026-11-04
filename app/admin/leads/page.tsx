"use client";
import { useEffect, useState } from "react";

export default function LeadsAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("all");

  async function load() {
    const r = await fetch("/api/admin/leads");
    const d = await r.json();
    setItems(Array.isArray(d) ? d : []);
  }
  useEffect(() => { load(); }, []);

  const shown = filter === "all" ? items : items.filter((l) => l.status === filter || l.type === filter);

  async function save(l: any) {
    const r = await fetch(`/api/admin/leads/${l.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: l.status, notes: l.notes }) });
    const d = await r.json();
    if (!r.ok) setMsg(d.error || "Save failed.");
    else {
      setItems((prev) => prev.map((x) => (x.id === l.id ? d : x)));
      setMsg("Saved.");
    }
  }

  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Leads</h1>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <div className="row">
        <div className="filters">
          {["all", "new", "contacted", "won", "lost"].map((s) => (
            <button key={s} className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
        <a className="btn ghost small" href="/api/admin/leads?export=csv" style={{ marginLeft: "auto" }}>Export CSV</a>
      </div>
      {shown.map((l) => (
        <div className="admin-card" key={l.id}>
          <strong>{l.type}</strong> · {l.name || l.email} · {l.email} · <span style={{ color: "var(--muted)" }}>{new Date(l.createdAt).toLocaleString()}</span>
          <p style={{ color: "var(--muted)" }}>{l.company} {l.website} {l.service} {l.budget}</p>
          <p>{l.message}</p>
          <div className="grid g2">
            <div className="field"><label>Status</label>
              <select value={l.status || "new"} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: e.target.value } : x)))}>
                {["new", "contacted", "won", "lost"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field"><label>Notes</label><input value={l.notes || ""} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === l.id ? { ...x, notes: e.target.value } : x)))} /></div>
          </div>
          <button className="btn primary small" onClick={() => save(l)}>Save</button>
        </div>
      ))}
      {shown.length === 0 && <p>No leads match.</p>}
    </div>
  );
}
