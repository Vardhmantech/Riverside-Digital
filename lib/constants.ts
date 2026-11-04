import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "rd_admin";
export const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12h inactivity window (sliding)

export function getJwtSecret(): string {
  return process.env.ADMIN_JWT_SECRET || "dev-only-change-me-in-production";
}

export function getAdminAllowlist(): string[] {
  const raw =
    process.env.ADMIN_EMAILS ||
    process.env.SEED_ADMIN_EMAIL ||
    "hello@riverside.digital";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}
