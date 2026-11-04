import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readCollection } from "@/lib/store";
import { mustAdmin } from "@/lib/api";

export async function GET(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const audits = await readCollection<any>("audits");
  const sorted = [...audits].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const today = new Date().toISOString().slice(0, 10);
  return NextResponse.json({ items: sorted, todayCount: sorted.filter((a) => String(a.createdAt || "").startsWith(today)).length, total: sorted.length });
}
