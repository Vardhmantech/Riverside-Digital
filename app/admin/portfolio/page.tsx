"use client";
import { useState } from "react";
import { useCollection, saveItem } from "@/components/AdminKit";

const SECTORS = ["Technology", "Agri", "Lifestyle", "Education", "Wellness", "Startup"];

export default function PortfolioAdmin() {
  const { items, setItems, loading, msg, setMsg, base, load } = useCollection("portfolio");
  const set = (id: string, k: string, v: any) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, [k]: v } : p)));

  async function save(item: any) {
    try {
      const payload = {
        ...item,
        serviceTags: Array.isArray(item.serviceTags) ? item.serviceTags : String(item.serviceTags || "").split(",").map((s: string) => s.trim()).filter(Boolean),
        results: Array.isArray(item.results) ? item.results : String(item.results || "").split("\n").map((s: string) => s.trim()).filter(Boolean),
      };
      const next = await saveItem(base, payload);
      setItems((prev) => prev.map((p) => (p.id === next.id ? next : p)));
      setMsg(`Saved ${item.client} — live now.`);
    } catch (e: any) { setMsg(e.message); }
  }

  async function addNew() {
    const res = await fetch(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client: "New client", slug: `new-${Date.now()}`, sector: "Technology", serviceTags: [], headlineMetric: "+0%", metricLabel: "result to fill in", challenge: "", approach: "", results: [], featured: false, visible: false, order: items.length + 1 }) });
    if (res.ok) load();
  }

  async function del(id: string) {
    if (!confirm("Delete this case study? This cannot be undone.")) return;
    const res = await fetch(`${base}/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((p) => p.id !== id));
  }

  if (loading) return <p>Loading…</p>;
  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Portfolio</h1>
      <p style={{ color: "var(--muted)" }}>Tip: keep an item Hidden while you make bigger changes, then switch it visible.</p>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <button className="btn primary small" onClick={addNew}>Add case study</button>
      {items.map((p) => (
        <div className="admin-card" key={p.id}>
          <div className="grid g2">
            <div className="field"><label>Client</label><input value={p.client || ""} onChange={(e) => set(p.id, "client", e.target.value)} /></div>
            <div className="field"><label>Slug</label><input value={p.slug || ""} onChange={(e) => set(p.id, "slug", e.target.value)} /></div>
          </div>
          <div className="grid g2">
            <div className="field"><label>Sector</label>
              <select value={p.sector || "Technology"} onChange={(e) => set(p.id, "sector", e.target.value)}>
                {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field"><label>Service tags (comma separated)</label><input value={Array.isArray(p.serviceTags) ? p.serviceTags.join(", ") : p.serviceTags || ""} onChange={(e) => set(p.id, "serviceTags", e.target.value)} /></div>
          </div>
          <div className="grid g2">
            <div className="field"><label>Headline metric</label><input value={p.headlineMetric || ""} onChange={(e) => set(p.id, "headlineMetric", e.target.value)} /></div>
            <div className="field"><label>Metric label</label><input value={p.metricLabel || ""} onChange={(e) => set(p.id, "metricLabel", e.target.value)} /></div>
          </div>
          <div className="field"><label>Challenge</label><textarea rows={3} value={p.challenge || ""} onChange={(e) => set(p.id, "challenge", e.target.value)} /></div>
          <div className="field"><label>Approach (what we did)</label><textarea rows={3} value={p.approach || ""} onChange={(e) => set(p.id, "approach", e.target.value)} /></div>
          <div className="field"><label>Results (one per line)</label><textarea rows={4} value={Array.isArray(p.results) ? p.results.join("\n") : p.results || ""} onChange={(e) => set(p.id, "results", e.target.value)} /></div>
          <div className="grid g2">
            <div className="field"><label>Order</label><input type="number" value={p.order ?? 1} onChange={(e) => set(p.id, "order", Number(e.target.value))} /></div>
            <div className="field">
              <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={!!p.featured} onChange={(e) => set(p.id, "featured", e.target.checked)} style={{ width: 20, height: 20 }} /> Featured on Home</label>
              <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}><input type="checkbox" checked={p.visible !== false} onChange={(e) => set(p.id, "visible", e.target.checked)} style={{ width: 20, height: 20 }} /> Visible</label>
            </div>
          </div>
          <div className="row">
            <button className="btn primary small" onClick={() => save(p)}>Save</button>
            <button className="btn ghost small" onClick={() => del(p.id)}>Delete</button>
            <a className="btn ghost small" href={p.slug ? `/portfolio/${p.slug}` : "/portfolio"} target="_blank" rel="noreferrer">View on site</a>
          </div>
        </div>
      ))}
    </div>
  );
}
