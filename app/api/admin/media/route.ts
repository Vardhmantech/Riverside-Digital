import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { v4 as uuid } from "uuid";
import { readCollection, writeCollection } from "@/lib/store";
import { mustAdmin, ok, fail } from "@/lib/api";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  return ok(await readCollection("media"));
}

export async function POST(req: NextRequest) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Send multipart form with file + alt.", 400);
  const file = form.get("file") as File | null;
  const alt = String(form.get("alt") || "").trim();
  if (!file || typeof (file as any).arrayBuffer !== "function") return fail("Add a file to upload.", 400);
  if (!alt) return fail("Alt text is required for every image.", 400);
  if ((file as File).size > 5 * 1024 * 1024) return fail("File must be under 5MB.", 400);
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"];
  if (file.type && !allowed.includes(file.type)) return fail("Upload JPG, PNG, WebP, AVIF, or SVG.", 400);

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = path.extname((file as any).name || "").toLowerCase() || (file.type.includes("png") ? ".png" : ".jpg");
  const name = `${Date.now()}-${uuid().slice(0, 6)}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);

  const rows = await readCollection<any>("media");
  const item = {
    id: `media-${uuid().slice(0, 8)}`,
    file: `/uploads/${name}`,
    alt,
    size: (file as File).size,
    type: file.type,
    credit: String(form.get("credit") || ""),
    createdAt: new Date().toISOString(),
  };
  rows.push(item);
  await writeCollection("media", rows);
  try { revalidatePath("/", "layout"); } catch {}
  return ok(item, 201);
}
