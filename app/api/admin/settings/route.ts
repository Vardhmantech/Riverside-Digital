import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSettingsDoc, saveSettingsDoc } from "@/lib/store";
import { mustAdmin, ok } from "@/lib/api";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  return ok(await getSettingsDoc());
}

export async function PUT(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const next = await saveSettingsDoc(body);
  try { revalidatePath("/", "layout"); } catch {}
  return ok(next);
}
