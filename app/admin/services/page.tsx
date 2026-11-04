"use client";
import { useCollection, saveItem } from "@/components/AdminKit";

export default function ServicesAdmin() {
  const { items, setItems, loading, msg, setMsg, base } = useCollection("services");
  const set = (id: string, k: string, v: any) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, [k]: v } : p)));

  async function save(item: any) {
    try {
      const payload = { ...item, included: Array.isArray(item.included) ? item.included : String(item.included || "").split("\n").map((s: string) => s.trim()).filter(Boolean) };
      const next = await saveItem(base, payload);
      setItems((prev) => prev.map((p) => (p.id === next.id ? next : p)));
      setMsg(`Saved ${item.title} — live now.`);
    } catch (e: any) { setMsg(e.message); }
  }

  async function del(id: string) {
    if (!confirm("Delete this service? This cannot be undone.")) return;
    const res = await fetch(`${base}/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((p) => p.id !== id));
  }

  if (loading) return <p>Loading…</p>;
  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Services</h1>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      {items.map((s) => (
        <div className="admin-card" key={s.id}>
          <div className="grid g2">
            <div className="field"><label>Title</label><input value={s.title || ""} onChange={(e) => set(s.id, "title", e.target.value)} /></div>
            <div className="field"><label>Slug</label><input value={s.slug || ""} onChange={(e) => set(s.id, "slug", e.target.value)} /></div>
          </div>
          <div className="field"><label>Summary (one sentence)</label><input value={s.summary || ""} onChange={(e) => set(s.id, "summary", e.target.value)} /></div>
          <div className="field"><label>Description</label><textarea rows={3} value={s.description || ""} onChange={(e) => set(s.id, "description", e.target.value)} /></div>
          <div className="field"><label>What is included (one per line)</label><textarea rows={5} value={Array.isArray(s.included) ? s.included.join("\n") : s.included || ""} onChange={(e) => set(s.id, "included", e.target.value)} /></div>
          <div className="field"><label>Who it is for</label><input value={s.audience || ""} onChange={(e) => set(s.id, "audience", e.target.value)} /></div>
          <div className="grid g2">
            <div className="field"><label>Order</label><input type="number" value={s.order ?? 1} onChange={(e) => set(s.id, "order", Number(e.target.value))} /></div>
            <div className="field"><label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={s.visible !== false} onChange={(e) => set(s.id, "visible", e.target.checked)} style={{ width: 20, height: 20 }} /> Visible (hide to edit privately)</label></div>
          </div>
          <div className="row">
            <button className="btn primary small" onClick={() => save(s)}>Save</button>
            <button className="btn ghost small" onClick={() => del(s.id)}>Delete</button>
            <a className="btn ghost small" href="/services" target="_blank" rel="noreferrer">View on site</a>
          </div>
        </div>
      ))}
    </div>
  );
}
