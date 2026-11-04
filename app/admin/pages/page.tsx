"use client";
import { useMemo, useState } from "react";
import { useCollection, saveItem } from "@/components/AdminKit";

export default function PagesAdmin() {
  const { items, setItems, loading, msg, setMsg, base, load } = useCollection("pages");
  const [filter, setFilter] = useState("all");
  const pages = useMemo(() => {
    const names = Array.from(new Set(items.map((i) => i.page)));
    return ["all", ...names];
  }, [items]);
  const shown = filter === "all" ? items : items.filter((i) => i.page === filter);

  async function save(item: any) {
    try {
      if (item.headline && item.headline.length > 120) throw new Error("Headline is over 120 characters. Shorten it.");
      const next = await saveItem(base, item);
      setItems((prev) => prev.map((p) => (p.id === next.id ? next : p)));
      setMsg(`Saved ${item.page}/${item.section} — live now.`);
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  async function restore(item: any) {
    try {
      const res = await fetch(`${base}/${encodeURIComponent(item.id)}?restore=1`, { method: "PUT" });
      const data = await res.json();
      if (!res.ok) throw new Error((data as any).error || "Restore failed.");
      setItems((prev) => prev.map((p) => (p.id === item.id ? data : p)));
      setMsg("Restored previous version.");
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  const set = (id: string, k: string, v: any) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, [k]: v } : p)));

  if (loading) return <p>Loading…</p>;
  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Pages</h1>
      <p style={{ color: "var(--muted)" }}>Edit text, buttons, and links. One Save makes it live. <a href="/" target="_blank" rel="noreferrer">View on site →</a></p>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <div className="filters">
        {pages.map((p) => (
          <button key={p} className="chip" aria-pressed={filter === p} onClick={() => setFilter(p)}>{p}</button>
        ))}
      </div>
      {shown.map((item) => (
        <div className="admin-card" key={item.id}>
          <strong>{item.page} / {item.section}</strong>
          <div className="grid g2 mt">
            <div className="field"><label>Kicker</label><input value={item.kicker || ""} onChange={(e) => set(item.id, "kicker", e.target.value)} /></div>
            <div className="field"><label>Headline (max 120)</label><input value={item.headline || ""} onChange={(e) => set(item.id, "headline", e.target.value)} /></div>
          </div>
          <div className="field"><label>Body</label><textarea value={item.body || ""} onChange={(e) => set(item.id, "body", e.target.value)} rows={4} /></div>
          <div className="grid g2">
            <div className="field"><label>Button label</label><input value={item.buttonLabel || ""} onChange={(e) => set(item.id, "buttonLabel", e.target.value)} /></div>
            <div className="field"><label>Button link</label><input value={item.buttonLink || ""} onChange={(e) => set(item.id, "buttonLink", e.target.value)} /></div>
          </div>
          <div className="grid g2">
            <div className="field"><label>Order</label><input type="number" value={item.order ?? 1} onChange={(e) => set(item.id, "order", Number(e.target.value))} /></div>
            <div className="field"><label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={item.visible !== false} onChange={(e) => set(item.id, "visible", e.target.checked)} style={{ width: 20, height: 20 }} /> Visible</label></div>
          </div>
          <div className="row">
            <button className="btn primary small" onClick={() => save(item)}>Save</button>
            {item._prev && <button className="btn ghost small" onClick={() => restore(item)}>Restore previous</button>}
            <button className="btn ghost small" onClick={load}>Reload</button>
          </div>
        </div>
      ))}
    </div>
  );
}
