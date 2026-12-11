import { CONTACT_EMAIL } from "./contact";
import { readCollection, byOrder, visible, getSettingsDoc } from "./store";

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

type Raw = { pages: any[]; services: any[]; portfolio: any[]; clients: any[]; stats: any[]; testimonials: any[]; settings: any };

/* Public content changes only from /admin, so one read serves every page
   for a minute: far fewer queries and DB connections per hour.
   If MySQL refuses (e.g. the hourly connection cap), pages never crash:
   they get the last good content (memory, then a disk snapshot that
   survives restarts), else empty content so the built-in defaults render. */
const TTL_MS = 60_000;
const RETRY_MS = 30_000;
const SNAPSHOT = path.join(os.tmpdir(), "riverside-content-snapshot.json");
const EMPTY: Raw = { pages: [], services: [], portfolio: [], clients: [], stats: [], testimonials: [], settings: {} };

let lastGood: Raw | null = null;
let cached: { until: number; data: Promise<Raw> } | null = null;

async function readRaw(): Promise<Raw> {
  const [pages, services, portfolio, clients, stats, testimonials, settings] = await Promise.all([
    readCollection<any>("page_content"),
    readCollection<any>("services"),
    readCollection<any>("portfolio"),
    readCollection<any>("clients"),
    readCollection<any>("stats"),
    readCollection<any>("testimonials"),
    getSettingsDoc(),
  ]);
  return { pages, services, portfolio, clients, stats, testimonials, settings };
}

function fallback(): Raw {
  if (lastGood) return lastGood;
  try {
    lastGood = JSON.parse(fs.readFileSync(SNAPSHOT, "utf8")) as Raw;
    return lastGood;
  } catch {
    return EMPTY;
  }
}

async function loadRaw(): Promise<Raw> {
  try {
    const raw = await readRaw();
    lastGood = raw;
    fs.promises.writeFile(SNAPSHOT, JSON.stringify(raw)).catch(() => {});
    return raw;
  } catch (err) {
    console.error("[content] MySQL read failed, serving last good content:", (err as Error)?.message);
    if (cached) cached.until = Date.now() + RETRY_MS;
    return fallback();
  }
}

export async function getPublicContent() {
  if (!cached || Date.now() > cached.until) {
    cached = { until: Date.now() + TTL_MS, data: loadRaw().then(swapEmail) };
  }
  return shape(await cached.data);
}

// The public address moved to CONTACT_EMAIL; older CMS rows still hold the old one.
const OLD_EMAIL = /hello@riverside\.digital/gi;
function swapEmail<T>(v: T): T {
  if (typeof v === "string") return v.replace(OLD_EMAIL, CONTACT_EMAIL) as T;
  if (Array.isArray(v)) return v.map(swapEmail) as T;
  if (v && typeof v === "object" && !(v instanceof Date) && !Buffer.isBuffer(v)) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swapEmail(x)])) as T;
  }
  return v;
}

function shape({ pages, services, portfolio, clients, stats, testimonials, settings }: Raw) {
  const page = (pageName: string, section: string) =>
    pages.find((p) => p.page === pageName && p.section === section);
  return {
    pages,
    page,
    services: byOrder(visible(services)),
    allServices: byOrder(services),
    portfolio: byOrder(visible(portfolio)),
    allPortfolio: byOrder(portfolio),
    clients: byOrder(visible(clients)),
    stats: byOrder(stats),
    testimonials,
    featuredTestimonial: testimonials.find((t: any) => t.featured) ?? testimonials[0],
    settings,
  };
}

export function excerpt(s: string, n = 140): string {
  if (!s) return "";
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}
