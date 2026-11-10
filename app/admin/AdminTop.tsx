"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminTop() {
  const router = useRouter();
  const [me, setMe] = useState<{ email?: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMe(d?.admin ? { email: d.admin.email } : null))
      .catch(() => null);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-top">
      <span className="admin-top__hint">Save equals live — every save updates the public site instantly.</span>
      {me?.email && <span className="admin-top__user">{me.email}</span>}
      <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
        <a href="/" target="_blank" rel="noreferrer" className="btn ghost small">View on site</a>
        <button className="btn ghost small" onClick={logout}>Log out</button>
      </span>
    </div>
  );
}
