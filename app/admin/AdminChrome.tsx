"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminTop } from "./AdminTop";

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

export function AdminChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";

  // Login renders bare, centered — no sidebar or topbar.
  if (pathname.startsWith("/admin/login")) {
    return <div className="admin-shell admin-shell--solo">{children}</div>;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side" aria-label="Admin menu">
        <div className="admin-side__brand">
          Riverside <em>· Admin</em>
        </div>
        <nav className="admin-side__nav" aria-label="Admin sections">
          {NAV.map((n) => {
            const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="admin-side__view">View live site →</Link>
      </aside>
      <div className="admin-main">
        <AdminTop />
        {children}
      </div>
    </div>
  );
}
