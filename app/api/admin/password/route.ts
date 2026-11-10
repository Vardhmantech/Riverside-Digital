import type { NextRequest } from "next/server";
import { readCollection, writeCollection } from "@/lib/store";
import { mustAdmin, ok, fail } from "@/lib/api";
import { verifyPassword, hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const gate = await mustAdmin(req);
  if (gate.error) return gate.error;
  const admin = gate.admin;
  if (!admin) return fail("Unauthorized.", 401);
  const body = await req.json().catch(() => ({}));
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");
  if (next.length < 8) return fail("Use at least 8 characters for the new password.");

  const admins = await readCollection<any>("admins");
  const row = admins.find((a: any) => a.email.toLowerCase() === admin.email.toLowerCase());
  if (!row) return fail("Admin account not found.", 404);
  if (!(await verifyPassword(current, row.passwordHash))) return fail("Current password is incorrect.", 401);

  row.passwordHash = await hashPassword(next);
  row.updatedAt = new Date().toISOString();
  await writeCollection("admins", admins);
  return ok({ changed: true });
}
