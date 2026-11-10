"use client";
import { useEffect, useState } from "react";

function PasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (newPassword !== confirm) return setMsg("New passwords do not match.");
    if (newPassword.length < 8) return setMsg("Use at least 8 characters for the new password.");
    setBusy(true);
    try {
      const r = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Change failed.");
      setMsg("Password changed — use the new one on your next login.");
      setCurrentPassword(""); setNewPassword(""); setConfirm("");
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-card">
      <h3>Change your password</h3>
      <p style={{ color: "var(--muted)", fontSize: 14 }}>Applies to email + password sign-in immediately. Does not affect Google sign-in.</p>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="pw-current">Current password</label>
          <input id="pw-current" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
        </div>
        <div className="grid g2">
          <div className="field">
            <label htmlFor="pw-new">New password (min 8)</label>
            <input id="pw-new" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
          </div>
          <div className="field">
            <label htmlFor="pw-confirm">Repeat new password</label>
            <input id="pw-confirm" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <button className="btn primary" disabled={busy}>{busy ? "Saving…" : "Change password"}</button>
      </form>
    </div>
  );
}

export default function SettingsAdmin() {
  const [doc, setDoc] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [adminEmails, setAdminEmails] = useState("");
  const [socials, setSocials] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => {
      setDoc(d);
      setAdminEmails((d.adminEmails || []).join(", "));
      setSocials(JSON.stringify(d.socials || [], null, 2));
    }).catch(() => null);
  }, []);

  async function save() {
    try {
      const payload = {
        ...doc,
        adminEmails: adminEmails.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
        socials: JSON.parse(socials || "[]"),
      };
      const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Save failed.");
      setDoc(d);
      setMsg("Saved — live now.");
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  if (!doc) return <p>Loading…</p>;
  const set = (k: string, v: any) => setDoc((d: any) => ({ ...d, [k]: v }));

  return (
    <div>
      <h1 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>Settings</h1>
      {msg && <p role="status" style={{ fontWeight: 600 }}>{msg}</p>}
      <div className="admin-card">
        <div className="grid g2">
          <div className="field"><label>Site name</label><input value={doc.siteName || ""} onChange={(e) => set("siteName", e.target.value)} /></div>
          <div className="field"><label>Contact email</label><input value={doc.contactEmail || ""} onChange={(e) => set("contactEmail", e.target.value)} /></div>
          <div className="field"><label>Lead notification email</label><input value={doc.notifyEmail || ""} onChange={(e) => set("notifyEmail", e.target.value)} /></div>
          <div className="field"><label>Admin emails (comma separated — Google allowlist)</label><input value={adminEmails} onChange={(e) => setAdminEmails(e.target.value)} /></div>
          <div className="field"><label>Audit daily limit</label><input type="number" value={doc.auditDailyLimit ?? 20} onChange={(e) => set("auditDailyLimit", Number(e.target.value))} /></div>
          <div className="field"><label>Audit per-visitor limit</label><input type="number" value={doc.auditPerVisitorLimit ?? 3} onChange={(e) => set("auditPerVisitorLimit", Number(e.target.value))} /></div>
        </div>
        <div className="field"><label>Social links (JSON)</label><textarea rows={4} value={socials} onChange={(e) => setSocials(e.target.value)} /></div>
        <div className="field"><label>SEO default description</label><textarea rows={2} value={doc.seo?.defaultDescription || ""} onChange={(e) => setDoc((d: any) => ({ ...d, seo: { ...d.seo, defaultDescription: e.target.value } }))} /></div>
        <button className="btn primary" onClick={save}>Save settings</button>
      </div>
      <PasswordCard />
      <div className="admin-card">
        <h3>Add another admin</h3>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Add their email to the admin email list above and save. They sign in with Google on first visit, or ask for a password account to be created at setup.</p>
      </div>
    </div>
  );
}
