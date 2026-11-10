"use client";
import { useEffect, useState } from "react";

async function getJSON(path: string) {
  const r = await fetch(path);
  if (!r.ok) throw new Error("Load failed.");
  return r.json();
}

const TABS = {
  clients: {
    label: "Clients",
    noun: "client",
    plural: "clients",
    hint: "The client list in the “Trusted by” wall on the Portfolio page. Untick Visible to hide a client without deleting it.",
    ordered: true,
    blank: (n: number) => ({ name: "New client", sector: "", featured: false, visible: true, order: n + 1 }),
  },
  stats: {
    label: "Results",
    noun: "result",
    plural: "results",
    hint: "The numbers band on the home page — first four by Order, so put your strongest number first. Name the client every number belongs to.",
    ordered: true,
    blank: (n: number) => ({ value: "+0%", label: "", client: "", order: n + 1 }),
  },
  testimonials: {
    label: "Testimonials",
    noun: "testimonial",
    plural: "testimonials",
    hint: "Quotes shown on their case study in Portfolio. Featured marks the quote to use where a single testimonial appears.",
    ordered: false,
    blank: () => ({ quote: "", person: "", role: "", company: "", featured: false }),
  },
} as const;

type TabId = keyof typeof TABS;

export default function ClientsAdmin() {
  const [tab, setTab] = useState<TabId>("clients");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const base = `/api/admin/${tab}`;
  const meta = TABS[tab];

  useEffect(() => {
    let live = true;
    setLoading(true);
    setMsg("");
    setDirty(new Set());
    setSaved(new Set());
    getJSON(base)
      .then((d) => { if (live) setItems(Array.isArray(d) ? d : []); })
      .catch((e) => { if (live) { setItems([]); setMsg(e.message); } })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [base]);

  const rows = meta.ordered ? [...items].sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9)) : items;

  const set = (id: string, k: string, v: any) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
    setDirty((d) => new Set(d).add(id));
    setSaved((s) => { const n = new Set(s); n.delete(id); return n; });
  };

  async function save(item: any) {
    try {
      const res = await fetch(`${base}/${item.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      setItems((prev) => prev.map((p) => (p.id === item.id ? data : p)));
      setDirty((d) => { const n = new Set(d); n.delete(item.id); return n; });
      setSaved((s) => new Set(s).add(item.id));
      setMsg("Saved — changes are live.");
    } catch (e: any) { setMsg(e.message); }
  }

  async function add() {
    try {
      const res = await fetch(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(meta.blank(items.length)) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't add.");
      setItems((prev) => [...prev, data]);
      setMsg(`Added a placeholder ${meta.noun} — edit it and press Save.`);
    } catch (e: any) { setMsg(e.message); }
  }

  async function del(id: string) {
    if (!confirm(`Delete this ${meta.noun}? This can't be undone.`)) return;
    const res = await fetch(`${base}/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((p) => p.id !== id));
      setMsg(`Deleted the ${meta.noun}.`);
    } else { setMsg("Deletion failed."); }
  }

  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Clients and proof</h1>
      <p className="admin-hint">
        Everything prospects see as proof: who you've worked with and what happened.
        Pick a section, edit the fields, press Save — changes go live immediately.
      </p>
      {msg && <p role="status" className="admin-msg">{msg}</p>}
      <div className="admin-toolbar">
        <div className="filters">
          {(Object.keys(TABS) as TabId[]).map((t) => (
            <button key={t} className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {TABS[t].label}{!loading ? ` · ${items.length}` : ""}
            </button>
          ))}
        </div>
        <button className="btn primary small admin-toolbar__add" onClick={add}>+ Add {meta.noun}</button>
      </div>
      <p className="admin-hint admin-hint--section">{meta.hint}</p>
      {loading ? (
        <div className="admin-card"><p className="admin-empty">Loading…</p></div>
      ) : rows.length === 0 ? (
        <div className="admin-card"><p className="admin-empty">No {meta.plural} yet. Press “+ Add {meta.noun}” to create the first one.</p></div>
      ) : (
        <div className="admin-card admin-card--list">
          {rows.map((it) => (
            <div className="admin-row" key={it.id}>
              {tab === "clients" && (
                <>
                  <div className="field"><label htmlFor={`${it.id}-name`}>Name</label><input id={`${it.id}-name`} value={it.name || ""} onChange={(e) => set(it.id, "name", e.target.value)} /></div>
                  <div className="field field--sector"><label htmlFor={`${it.id}-sector`}>Sector</label><input id={`${it.id}-sector`} value={it.sector || ""} placeholder="e.g. Education" onChange={(e) => set(it.id, "sector", e.target.value)} /></div>
                  <div className="field field--order"><label htmlFor={`${it.id}-order`}>Order</label><input id={`${it.id}-order`} type="number" value={it.order ?? 1} onChange={(e) => set(it.id, "order", Number(e.target.value))} /></div>
                  <label className="field field--toggle"><input type="checkbox" checked={it.visible !== false} onChange={(e) => set(it.id, "visible", e.target.checked)} /> Visible</label>
                  <label className="field field--toggle"><input type="checkbox" checked={!!it.featured} onChange={(e) => set(it.id, "featured", e.target.checked)} /> Featured</label>
                </>
              )}
              {tab === "stats" && (
                <>
                  <div className="field field--value"><label htmlFor={`${it.id}-value`}>Value</label><input id={`${it.id}-value`} value={it.value || ""} placeholder="e.g. +38%" onChange={(e) => set(it.id, "value", e.target.value)} /></div>
                  <div className="field"><label htmlFor={`${it.id}-label`}>Label</label><input id={`${it.id}-label`} value={it.label || ""} placeholder="e.g. Revenue growth" onChange={(e) => set(it.id, "label", e.target.value)} /></div>
                  <div className="field"><label htmlFor={`${it.id}-client`}>Client</label><input id={`${it.id}-client`} value={it.client || ""} placeholder="e.g. Mara & Co." onChange={(e) => set(it.id, "client", e.target.value)} /></div>
                  <div className="field field--order"><label htmlFor={`${it.id}-order`}>Order</label><input id={`${it.id}-order`} type="number" value={it.order ?? 1} onChange={(e) => set(it.id, "order", Number(e.target.value))} /></div>
                </>
              )}
              {tab === "testimonials" && (
                <>
                  <div className="field field--wide"><label htmlFor={`${it.id}-quote`}>Quote</label><textarea id={`${it.id}-quote`} rows={3} value={it.quote || ""} placeholder="Two sentences on what changed for them." onChange={(e) => set(it.id, "quote", e.target.value)} /></div>
                  <div className="field"><label htmlFor={`${it.id}-person`}>Person</label><input id={`${it.id}-person`} value={it.person || ""} onChange={(e) => set(it.id, "person", e.target.value)} /></div>
                  <div className="field"><label htmlFor={`${it.id}-role`}>Role</label><input id={`${it.id}-role`} value={it.role || ""} onChange={(e) => set(it.id, "role", e.target.value)} /></div>
                  <div className="field"><label htmlFor={`${it.id}-company`}>Company</label><input id={`${it.id}-company`} value={it.company || ""} onChange={(e) => set(it.id, "company", e.target.value)} /></div>
                  <label className="field field--toggle"><input type="checkbox" checked={!!it.featured} onChange={(e) => set(it.id, "featured", e.target.checked)} /> Featured</label>
                </>
              )}
              <div className="admin-row__actions">
                {dirty.has(it.id) ? <span className="admin-unsaved">Unsaved changes</span> : saved.has(it.id) ? <span className="admin-ok">Saved ✓</span> : null}
                <button className="btn primary small" onClick={() => save(it)}>Save</button>
                <button className="btn ghost small" onClick={() => del(it.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
