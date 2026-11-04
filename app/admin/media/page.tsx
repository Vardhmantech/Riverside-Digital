"use client";
import { useEffect, useState } from "react";

export default function MediaAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [alt, setAlt] = useState("");
  const [credit, setCredit] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function load() {
    const r = await fetch("/api/admin/media");
    const d = await r.json();
    setItems(Array.isArray(d) ? d : []);
  }
  useEffect(() => { load(); }, []);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setMsg("Choose a file first."); return; }
    if (!alt.trim()) { setMsg("Alt text is required for every image."); return; }
    const fd = new FormData();
    fd.append("file", file);
    fd.append("alt", alt);
    fd.append("credit", credit);
    const r = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await r.json();
    if (!r.ok) { setMsg(d.error || "Upload failed."); return; }
    setItems((prev) => [...prev, d]);
    setFile(null); setAlt(""); setCredit("");
    setMsg(`Uploaded ${d.file} — reuse it across pages.`);
  }

  async function del(id: string) {
    if (!confirm("Delete this file? Pages using it will lose the image.")) return;
    const r = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (r.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Media</h1>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <form onSubmit={upload} className="admin-card">
        <div className="field"><label>File (JPG, PNG, WebP, AVIF, SVG · under 5MB)</label><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
        <div className="field"><label>Alt text (required)</label><input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Aerial river delta in blue tones" /></div>
        <div className="field"><label>Credit or license note</label><input value={credit} onChange={(e) => setCredit(e.target.value)} /></div>
        <button className="btn primary small">Upload</button>
      </form>
      <div className="admin-grid">
        {items.map((m) => (
          <div className="admin-card" key={m.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.file} alt={m.alt} style={{ width: "100%", borderRadius: 12 }} loading="lazy" />
            <p style={{ fontSize: 14 }}><strong>Alt:</strong> {m.alt}<br /><code>{m.file}</code></p>
            <button className="btn ghost small" onClick={() => del(m.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
