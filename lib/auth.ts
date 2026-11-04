import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, SESSION_TTL_SECONDS, getJwtSecret } from "./constants";
import { readCollection, getSettingsDoc } from "./store";

export type Admin = {
  id: string;
  email: string;
  name?: string;
  passwordHash?: string;
  googleOnly?: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
};

export async function findAdminByEmail(email: string): Promise<Admin | null> {
  const admins = await readCollection<Admin>("admins");
  return admins.find((a) => a.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function verifyPassword(password: string, hash?: string): Promise<boolean> {
  if (!hash) return false;
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function signSession(admin: Admin): string {
  return jwt.sign(
    { sub: admin.id, email: admin.email, name: admin.name ?? "" },
    getJwtSecret(),
    { expiresIn: SESSION_TTL_SECONDS }
  );
}

export function verifySessionToken(token?: string | null): { sub: string; email: string; name?: string } | null {
  if (!token) return null;
  try {
    return jwt.verify(token, getJwtSecret()) as any;
  } catch {
    return null;
  }
}

export async function isEmailAllowlisted(email: string): Promise<boolean> {
  const settings = await getSettingsDoc().catch(() => ({} as any));
  const list: string[] = Array.isArray((settings as any)?.adminEmails)
    ? (settings as any).adminEmails
    : [];
  const envList = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const merged = new Set([...list.map((e) => String(e).toLowerCase()), ...envList]);
  if (merged.size === 0) {
    // Fall back to existing admins collection
    const admins = await readCollection<Admin>("admins");
    for (const a of admins) merged.add(a.email.toLowerCase());
  }
  return merged.has(email.toLowerCase());
}

export async function getSessionFromCookies(): Promise<{ sub: string; email: string; name?: string } | null> {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireAdminFromRequest(req: NextRequest): Promise<{ sub: string; email: string } | null> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const admin = await findAdminByEmail(payload.email).catch(() => null);
  if (!admin) return null;
  return payload as any;
}

// --- brute-force guard (in-memory, per instance) ---
const attempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_ATTEMPTS = 6;
const LOCK_MS = 10 * 60 * 1000;

export function loginKey(email: string, ip: string) {
  return `${email.toLowerCase()}|${ip}`;
}

export function isLocked(email: string, ip: string): { locked: boolean; retryAfterSec?: number } {
  const rec = attempts.get(loginKey(email, ip));
  if (!rec) return { locked: false };
  if (Date.now() < rec.lockedUntil) {
    return { locked: true, retryAfterSec: Math.ceil((rec.lockedUntil - Date.now()) / 1000) };
  }
  return { locked: false };
}

export function recordFailedLogin(email: string, ip: string) {
  const k = loginKey(email, ip);
  const rec = attempts.get(k) ?? { count: 0, lockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_ATTEMPTS) {
    rec.lockedUntil = Date.now() + LOCK_MS;
    rec.count = 0;
  }
  attempts.set(k, rec);
}

export function clearLoginAttempts(email: string, ip: string) {
  attempts.delete(loginKey(email, ip));
}
