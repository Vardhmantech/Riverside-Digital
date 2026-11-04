import fs from "node:fs/promises";
import path from "node:path";
import { seedAll } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");

export type CollectionName =
  | "admins"
  | "page_content"
  | "services"
  | "portfolio"
  | "clients"
  | "stats"
  | "testimonials"
  | "leads"
  | "audits"
  | "media"
  | "settings";

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function fileFor(name: CollectionName) {
  return path.join(DATA_DIR, `${name}.json`);
}

/** Read a collection; seeds from lib/seed.ts on first run. Always returns an array except settings. */
export async function readCollection<T = any>(name: CollectionName): Promise<T[]> {
  await ensureDir();
  const file = fileFor(name);
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (name === "settings") {
      // settings stored as single object wrapped in array for uniformity
      return Array.isArray(parsed) ? (parsed as T[]) : ([parsed] as unknown as T[]);
    }
    return (Array.isArray(parsed) ? parsed : []) as T[];
  } catch {
    const seeded = await seedAll();
    const data: any = (seeded as any)[name] ?? [];
    const toWrite = name === "settings" ? data : data;
    await fs.writeFile(file, JSON.stringify(toWrite, null, 2), "utf8");
    return (Array.isArray(toWrite) ? toWrite : [toWrite]) as T[];
  }
}

export async function writeCollection(name: CollectionName, rows: any[]): Promise<void> {
  await ensureDir();
  const payload = name === "settings" ? rows[0] ?? {} : rows;
  await fs.writeFile(fileFor(name), JSON.stringify(payload, null, 2), "utf8");
}

export async function readSettings<T = any>(): Promise<T> {
  const rows = await readCollection<any>("settings");
  if (Array.isArray(rows) && rows.length > 0 && rows[0] && typeof rows[0] === "object" && !Array.isArray(rows[0])) {
    // file may store object directly — handle both shapes
    return rows[0] as T;
  }
  // If file stored a bare object, readCollection wrapped it; unwrap once more if needed
  return (rows as unknown as T) ?? ({} as T);
}

// Direct settings read that tolerates bare-object files
export async function getSettingsDoc(): Promise<any> {
  await ensureDir();
  const file = fileFor("settings");
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed[0] ?? {};
    return parsed ?? {};
  } catch {
    const seeded = await seedAll();
    const doc = (seeded as any).settings ?? {};
    await fs.writeFile(file, JSON.stringify(doc, null, 2), "utf8");
    return doc;
  }
}

export async function saveSettingsDoc(doc: any): Promise<any> {
  await ensureDir();
  const next = { ...doc, updatedAt: new Date().toISOString() };
  await fs.writeFile(fileFor("settings"), JSON.stringify(next, null, 2), "utf8");
  return next;
}

export function visible<T extends { visible?: boolean }>(rows: T[]): T[] {
  return rows.filter((r) => r.visible !== false);
}

export function byOrder<T extends { order?: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}
