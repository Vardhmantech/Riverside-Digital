import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { findAdminByEmail, isEmailAllowlisted } from "@/lib/auth";
import { sendPasswordReset } from "@/lib/email";
import { issueResetToken } from "@/lib/reset";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "Enter your admin email." }, { status: 400 });
  const admin = await findAdminByEmail(email);
  // Always respond generically to avoid enumeration, but only email allowlisted admins
  if (admin && (await isEmailAllowlisted(email))) {
    const token = issueResetToken(email);
    await sendPasswordReset(email, token).catch(() => null);
  }
  return NextResponse.json({ ok: true, message: "If that email is an admin, a reset link is on its way." });
}
