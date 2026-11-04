import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readCollection, writeCollection } from "@/lib/store";
import { mustAdmin, ok, fail } from "@/lib/api";
import { revalidatePath } from "next/cache";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const leads = await readCollection<any>("leads");
  const i = leads.findIndex((l) => l.id === params.id);
  if (i < 0) return fail("Not found.", 404);
  leads[i] = { ...leads[i], status: body.status ?? leads[i].status, notes: body.notes ?? leads[i].notes, updatedAt: new Date().toISOString() };
  await writeCollection("leads", leads);
  try { revalidatePath("/", "layout"); } catch {}
  return ok(leads[i]);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const leads = await readCollection<any>("leads");
  await writeCollection("leads", leads.filter((l) => l.id !== params.id));
  return ok({ deleted: params.id });
}
