"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/admin";
  const err = params.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(err === "denied" ? "That Google account is not on the admin list." : err === "google" ? "Google sign-in failed. Try email and password." : "");
  const [forgot, setForgot] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      router.push(next);
      router.refresh();
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendReset() {
    setMsg("");
    const res = await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setMsg(data.message || "Check your inbox.");
  }

  return (
    <div className="admin-shell" style={{ gridTemplateColumns: "1fr" }}>
      <div className="admin-main" style={{ margin: "0 auto", width: "100%", maxWidth: 480 }}>
        <div className="admin-card login-card">
          <h1 style={{ fontFamily: "var(--font-display)", margin: "0 0 6px" }}>Admin login</h1>
          <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>Same domain, protected area. Sessions expire after 12 hours of inactivity.</p>
          {msg && <p role="alert" style={{ fontWeight: 600 }}>{msg}</p>}
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="li-email">Email</label>
              <input id="li-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="li-pass">Password</label>
              <input id="li-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </div>
            <button className="btn primary" disabled={busy} style={{ width: "100%" }}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <div className="row mt">
            <a className="btn ghost small" href="/api/auth/google">Continue with Google</a>
            <button className="btn ghost small" onClick={() => setForgot((v) => !v)}>Forgot password</button>
          </div>
          {forgot && (
            <div className="mt">
              <p style={{ fontSize: 14 }}>Enter your admin email above, then press send link.</p>
              <button className="btn ghost small" onClick={sendReset}>Send reset link</button>
            </div>
          )}
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 16 }}>Google sign-in works only for emails in Settings → Admin email list.</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <LoginInner />
    </Suspense>
  );
}
