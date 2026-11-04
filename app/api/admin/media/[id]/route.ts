import type { NextRequest } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { readCollection, writeCollection } from "@/lib/store";
import { mustAdmin, ok, fail } from "@/lib/api";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await mustAdmin(req);
  if (error) return error;
  const rows = await readCollection<any>("media");
  const item = rows.find((r) => r.id === params.id);
  if (!item) return fail("Not found.", 404);
  await writeCollection("media", rows.filter((r) => r.id !== params.id));
  try {
    if (item.file?.startsWith("/uploads/")) {
      await fs.unlink(path.join(process.cwd(), "public", item.file.replace("/uploads/", "uploads/")));
    }
  } catch {}
  return ok({ deleted: params.id });
}
