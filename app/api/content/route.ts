import { NextResponse } from "next/server";
import { readCollection, byOrder, visible, getSettingsDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [pages, services, portfolio, clients, stats, testimonials, settings] = await Promise.all([
    readCollection("page_content"),
    readCollection("services"),
    readCollection("portfolio"),
    readCollection("clients"),
    readCollection("stats"),
    readCollection("testimonials"),
    getSettingsDoc().catch(() => ({})),
  ]);
  return NextResponse.json({
    pages: (pages as any[]).filter((p) => p.visible !== false),
    services: byOrder(visible(services as any[])),
    portfolio: byOrder(visible(portfolio as any[])),
    clients: byOrder(visible(clients as any[])),
    stats: byOrder(stats as any[]),
    testimonials,
    settings: { siteName: (settings as any)?.siteName, contactEmail: (settings as any)?.contactEmail, socials: (settings as any)?.socials, seo: (settings as any)?.seo },
  });
}
