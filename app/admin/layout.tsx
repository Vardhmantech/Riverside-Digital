import type { Metadata } from "next";
import Link from "next/link";
import { AdminTop } from "./AdminTop";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/clients", label: "Clients and proof" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/audit", label: "AI Audit" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-side" aria-label="Admin menu">
        <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "#fff", margin: "4px 8px 14px" }}>
          Riverside · Admin
        </p>
        <nav style={{ display: "grid", gap: 2 }}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
        <p style={{ fontSize: 13, margin: "18px 8px 0" }}>
          <Link href="/" style={{ color: "#8fc6ef" }}>View live site →</Link>
        </p>
      </aside>
      <div className="admin-main">
        <AdminTop />
        {children}
      </div>
    </div>
  );
}
