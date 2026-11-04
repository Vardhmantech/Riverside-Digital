import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { v4 as uuid } from "uuid";
import { readCollection, writeCollection } from "@/lib/store";
import { signSession, isEmailAllowlisted } from "@/lib/auth";
import { ADMIN_COOKIE, SESSION_TTL_SECONDS } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/admin/login?error=google", req.url));
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/api/auth/callback";
  try {
    const client = new OAuth2Client(clientId, clientSecret, redirectUri);
    const { tokens } = await client.getToken(code);
    if (!tokens.id_token) throw new Error("No id_token");
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
    const payload = ticket.getPayload();
    const email = String(payload?.email || "").toLowerCase();
    if (!email || payload?.email_verified === false) throw new Error("Email not verified");

    if (!(await isEmailAllowlisted(email))) {
      return NextResponse.redirect(new URL("/admin/login?error=denied", req.url));
    }

    const admins = await readCollection<any>("admins");
    let admin = admins.find((a) => a.email.toLowerCase() === email);
    if (!admin) {
      admin = { id: `admin-${uuid().slice(0, 8)}`, email, name: payload?.name || email, passwordHash: "", googleOnly: true, createdAt: new Date().toISOString(), lastLoginAt: new Date().toISOString() };
      admins.push(admin);
    } else {
      admin.lastLoginAt = new Date().toISOString();
    }
    await writeCollection("admins", admins);

    const token = signSession(admin);
    const res = NextResponse.redirect(new URL("/admin", req.url));
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true, sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: SESSION_TTL_SECONDS,
    });
    return res;
  } catch (err) {
    return NextResponse.redirect(new URL("/admin/login?error=google", req.url));
  }
}
