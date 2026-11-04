import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readCollection, getSettingsDoc } from "@/lib/store";
import { mustAdmin } from "@/lib/api";

export async function GET(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const [leads, audits, portfolio, services] = await Promise.all([
    readCollection<any>("leads"),
    readCollection<any>("audits"),
    readCollection<any>("portfolio"),
    readCollection<any>("services"),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  return NextResponse.json({
    newLeads: leads.filter((l) => l.status === "new").length,
    totalLeads: leads.length,
    auditsToday: audits.filter((a) => String(a.createdAt || "").startsWith(today)).length,
    auditsTotal: audits.length,
    portfolioCount: portfolio.length,
    servicesCount: services.length,
    recentLeads: [...leads].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 5),
  });
}
