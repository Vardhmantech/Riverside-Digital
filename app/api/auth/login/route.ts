import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readCollection, writeCollection } from "@/lib/store";
import { findAdminByEmail, verifyPassword, signSession, isLocked, recordFailedLogin, clearLoginAttempts } from "@/lib/auth";
import { ADMIN_COOKIE, SESSION_TTL_SECONDS } from "@/lib/constants";
import { clientIp } from "@/lib/api";

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });

  const lock = isLocked(email, ip);
  if (lock.locked) return NextResponse.json({ error: `Too many attempts. Try again in ${lock.retryAfterSec}s.` }, { status: 429 });

  const admin = await findAdminByEmail(email);
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    recordFailedLogin(email, ip);
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  clearLoginAttempts(email, ip);

  const admins = await readCollection<any>("admins");
  const i = admins.findIndex((a) => a.email.toLowerCase() === email);
  if (i >= 0) {
    admins[i].lastLoginAt = new Date().toISOString();
    await writeCollection("admins", admins);
  }

  const token = signSession(admin);
  const res = NextResponse.json({ ok: true, email: admin.email, name: admin.name });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
