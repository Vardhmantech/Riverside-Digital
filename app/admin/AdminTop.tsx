"use client";
import { useRouter } from "next/navigation";

export function AdminTop() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <div className="admin-top">
      <span style={{ fontSize: 14, color: "var(--muted)" }}>Save equals live — every save updates the public site instantly.</span>
      <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
        <a href="/" target="_blank" rel="noreferrer" className="btn ghost small">View on site</a>
        <button className="btn ghost small" onClick={logout}>Log out</button>
      </span>
    </div>
  );
}
