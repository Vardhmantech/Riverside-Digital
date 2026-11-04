import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readCollection, writeCollection } from "@/lib/store";
import { mustAdmin } from "@/lib/api";

export async function GET(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const url = new URL(req.url);
  const leads = await readCollection<any>("leads");
  const sorted = [...leads].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  if (url.searchParams.get("export") === "csv") {
    const cols = ["id", "type", "name", "email", "company", "website", "service", "budget", "message", "status", "notes", "createdAt"];
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...sorted.map((l) => cols.map((c) => esc((l as any)[c])).join(","))].join("\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=leads.csv" } });
  }
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ error: "Leads are created by public forms." }, { status: 405 });
}
