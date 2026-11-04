import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { ADMIN_COOKIE } from "@/lib/constants";
import { findAdminByEmail } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return NextResponse.json({ admin: null }, { status: 401 });
  const admin = await findAdminByEmail(payload.email).catch(() => null);
  if (!admin) return NextResponse.json({ admin: null }, { status: 401 });
  return NextResponse.json({ admin: { email: admin.email, name: admin.name } });
}
