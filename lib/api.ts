import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { v4 as uuid } from "uuid";
import { readCollection, writeCollection, getSettingsDoc, saveSettingsDoc, type CollectionName } from "./store";
import { requireAdminFromRequest } from "./auth";
import { revalidatePath } from "next/cache";

export async function mustAdmin(req: NextRequest) {
  const admin = await requireAdminFromRequest(req);
  if (!admin) return { error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }) as any, admin: null };
  return { error: null, admin };
}

export function ok(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function listHandler(req: NextRequest, name: CollectionName) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  if (name === "settings") {
    const doc = await getSettingsDoc();
    return ok(doc);
  }
  const rows = await readCollection(name);
  return ok(rows);
}

export async function createHandler(req: NextRequest, name: CollectionName) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  if (name === "settings") return fail("Use PUT for settings.", 405);
  const rows = await readCollection<any>(name);
  const now = new Date().toISOString();
  const item = {
    id: (body as any).id || `${name.slice(0, 2)}-${uuid().slice(0, 8)}`,
    ...body,
    createdAt: (body as any).createdAt || now,
    updatedAt: now,
    _prev: undefined,
  };
  // keep last-saved for restore: store previous version on update, not create
  rows.push(item);
  await writeCollection(name, rows);
  revalidateAll();
  return ok(item, 201);
}

export async function updateHandler(req: NextRequest, name: CollectionName, id: string) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  if (name === "settings") {
    const body = await req.json().catch(() => ({}));
    const prev = await getSettingsDoc();
    const next = await saveSettingsDoc({ ...body, _prev: prev });
    revalidateAll();
    return ok(next);
  }
  const body = await req.json().catch(() => ({}));
  const rows = await readCollection<any>(name);
  const i = rows.findIndex((r) => r.id === id || (r as any).slug === id);
  if (i < 0) return fail("Not found.", 404);
  const prev = { ...rows[i] };
  delete (prev as any)._prev;
  rows[i] = { ...rows[i], ...body, id: rows[i].id, updatedAt: new Date().toISOString(), _prev: prev };
  await writeCollection(name, rows);
  revalidateAll();
  return ok(rows[i]);
}

export async function deleteHandler(req: NextRequest, name: CollectionName, id: string) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const rows = await readCollection<any>(name);
  const next = rows.filter((r) => r.id !== id && (r as any).slug !== id);
  if (next.length === rows.length) return fail("Not found.", 404);
  await writeCollection(name, next);
  revalidateAll();
  return ok({ deleted: id });
}

export async function restoreHandler(req: NextRequest, name: CollectionName, id: string) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  if (name === "settings") {
    const doc: any = await getSettingsDoc();
    if (!doc._prev) return fail("No previous version.", 404);
    const { _prev, ...rest } = doc;
    void rest;
    await saveSettingsDoc(doc._prev);
    revalidateAll();
    return ok(doc._prev);
  }
  const rows = await readCollection<any>(name);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0 || !rows[i]._prev) return fail("No previous version.", 404);
  rows[i] = { ...rows[i]._prev, _prev: undefined, updatedAt: new Date().toISOString() };
  await writeCollection(name, rows);
  revalidateAll();
  return ok(rows[i]);
}

function revalidateAll() {
  try {
    revalidatePath("/", "layout");
  } catch {}
}

// Simple in-memory rate limiter shared by public endpoints
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const rec = buckets.get(key);
  if (!rec || now > rec.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, remaining: max - 1 };
  }
  if (rec.count >= max) return { allowed: false, remaining: 0 };
  rec.count += 1;
  return { allowed: true, remaining: max - rec.count };
}

export function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
