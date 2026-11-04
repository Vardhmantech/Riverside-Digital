"use client";
import { useEffect, useState } from "react";

async function getJSON(path: string) {
  const r = await fetch(path);
  if (!r.ok) throw new Error("Load failed.");
  return r.json();
}

export default function ClientsAdmin() {
  const [tab, setTab] = useState<"clients" | "stats" | "testimonials">("clients");
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const base = `/api/admin/${tab}`;

  useEffect(() => {
    getJSON(base).then((d) => setItems(Array.isArray(d) ? d : [])).catch((e) => setMsg(e.message));
  }, [base]);

  const set = (id: string, k: string, v: any) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, [k]: v } : p)));

  async function save(item: any) {
    try {
      const res = await fetch(`${base}/${item.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      setItems((prev) => prev.map((p) => (p.id === item.id ? data : p)));
      setMsg("Saved — live now.");
    } catch (e: any) { setMsg(e.message); }
  }

  async function add() {
    const blank = tab === "clients" ? { name: "New client", sector: "Technology", featured: false, order: items.length + 1, visible: true }
      : tab === "stats" ? { value: "+0%", label: "Result", client: "Client", order: items.length + 1 }
      : { quote: "Quote", person: "Name", role: "Role", company: "Company", featured: false };
    const res = await fetch(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(blank) });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => [...prev, data]);
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this item?")) return;
    const res = await fetch(`${base}/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Clients and proof</h1>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <div className="filters">
        {(["clients", "stats", "testimonials"] as const).map((t) => (
          <button key={t} className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="chip" onClick={add}>+ Add</button>
      </div>
      {items.map((it) => (
        <div className="admin-card" key={it.id}>
          {tab === "clients" && (
            <div className="grid g2">
              <div className="field"><label>Name</label><input value={it.name || ""} onChange={(e) => set(it.id, "name", e.target.value)} /></div>
              <div className="field"><label>Sector</label><input value={it.sector || ""} onChange={(e) => set(it.id, "sector", e.target.value)} /></div>
              <div className="field"><label>Order</label><input type="number" value={it.order ?? 1} onChange={(e) => set(it.id, "order", Number(e.target.value))} /></div>
              <div className="field"><label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={!!it.featured} onChange={(e) => set(it.id, "featured", e.target.checked)} style={{ width: 20, height: 20 }} /> Featured (logo wall)</label></div>
            </div>
          )}
          {tab === "stats" && (
            <div className="grid g2">
              <div className="field"><label>Value</label><input value={it.value || ""} onChange={(e) => set(it.id, "value", e.target.value)} /></div>
              <div className="field"><label>Label</label><input value={it.label || ""} onChange={(e) => set(it.id, "label", e.target.value)} /></div>
              <div className="field"><label>Client (always name the client)</label><input value={it.client || ""} onChange={(e) => set(it.id, "client", e.target.value)} /></div>
              <div className="field"><label>Order</label><input type="number" value={it.order ?? 1} onChange={(e) => set(it.id, "order", Number(e.target.value))} /></div>
            </div>
          )}
          {tab === "testimonials" && (
            <>
              <div className="field"><label>Quote (two sentences)</label><textarea rows={3} value={it.quote || ""} onChange={(e) => set(it.id, "quote", e.target.value)} /></div>
              <div className="grid g2">
                <div className="field"><label>Person</label><input value={it.person || ""} onChange={(e) => set(it.id, "person", e.target.value)} /></div>
                <div className="field"><label>Role</label><input value={it.role || ""} onChange={(e) => set(it.id, "role", e.target.value)} /></div>
                <div className="field"><label>Company</label><input value={it.company || ""} onChange={(e) => set(it.id, "company", e.target.value)} /></div>
                <div className="field"><label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={!!it.featured} onChange={(e) => set(it.id, "featured", e.target.checked)} style={{ width: 20, height: 20 }} /> Featured on Home</label></div>
              </div>
            </>
          )}
          <div className="row mt">
            <button className="btn primary small" onClick={() => save(it)}>Save</button>
            <button className="btn ghost small" onClick={() => del(it.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
