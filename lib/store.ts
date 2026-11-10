import { getPool } from "./db";
import { SQL_TABLES, SQL_COLS, type ColType } from "./sql-schema";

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

function parseJson(v: any) {
  if (v == null) return undefined;
  if (typeof v !== "string") return v;
  try { return JSON.parse(v); } catch { return undefined; }
}

/** DB row -> plain doc (extra fields first, typed columns win). */
function rowToDoc(table: string, r: any) {
  if (table === "settings") {
    const doc = r?.data == null ? {} : (parseJson(r.data) ?? {});
    return doc;
  }
  const cols = SQL_COLS[table as CollectionName] ?? {};
  const doc: any = {};
  const extra = parseJson(r.extra);
  if (extra && typeof extra === "object") Object.assign(doc, extra);
  for (const k of Object.keys(cols)) {
    const type: ColType = cols[k];
    let v = r[k];
    if (type === "b") v = v == null ? undefined : Number(v) !== 0;
    else if (type === "n") v = v == null ? undefined : Number(v);
    else if (type === "j") v = parseJson(v);
    else v = v == null ? undefined : String(v);
    doc[k] = v;
  }
  return { id: r.id, ...doc };
}

/** Plain doc -> DB row (typed columns + extra bucket for the rest). */
function docToRow(table: string, doc: any) {
  if (table === "settings") return { data: JSON.stringify(doc ?? {}) };
  const cols = SQL_COLS[table as CollectionName] ?? {};
  const row: any = { id: doc.id };
  const extra: any = {};
  for (const [k, v] of Object.entries(doc)) {
    if (k === "id") continue;
    const type: ColType | undefined = cols[k];
    if (!type) { extra[k] = v; continue; }
    if (type === "b") row[k] = v == null ? null : v === true || v === 1 ? 1 : 0;
    else if (type === "n") row[k] = v == null || Number.isNaN(Number(v)) ? null : Number(v);
    else if (type === "j") row[k] = v == null ? null : JSON.stringify(v);
    else row[k] = v == null ? null : String(v);
  }
  row.extra = Object.keys(extra).length ? JSON.stringify(extra) : null;
  return row;
}

const insertCache = new Map<string, string>();
function insertSql(name: CollectionName): string {
  let sql = insertCache.get(name);
  if (!sql) {
    // canonical column list — every row always carries the same arity,
    // regardless of missing optional fields
    const cols = ["id", ...Object.keys(SQL_COLS[name]), "extra"];
    sql = `INSERT INTO \`${SQL_TABLES[name]}\` (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`;
    insertCache.set(name, sql);
  }
  return sql;
}

function tableName(name: CollectionName): string {
  const table = SQL_TABLES[name];
  if (!table) throw new Error(`Unknown collection: ${name}`);
  return table;
}

/** Read a collection from MySQL. Always returns an array (settings -> [doc]). */
export async function readCollection<T = any>(name: CollectionName): Promise<T[]> {
  const table = tableName(name);
  const [rows] = await getPool().query(`SELECT * FROM \`${table}\``);
  return (rows as any[]).map((r) => rowToDoc(table, r)) as T[];
}

/** Replace a whole collection in one transaction. */
export async function writeCollection(name: CollectionName, rows: any[]): Promise<void> {
  const table = tableName(name);
  if (table === "settings") { await saveSettingsDoc(rows[0] ?? {}); return; }
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(`DELETE FROM \`${table}\``);
    for (const row of rows) {
      const r = docToRow(table, row);
      const params = ["id", ...Object.keys(SQL_COLS[name]), "extra"].map((k) => r[k] ?? null);
      await conn.execute(insertSql(name), params);
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

// Settings is a singleton document in the settings table.
export async function readSettings<T = any>(): Promise<T> {
  const rows = await readCollection<any>("settings");
  return (rows[0] ?? {}) as T;
}

export async function getSettingsDoc(): Promise<any> {
  return readSettings();
}

export async function saveSettingsDoc(doc: any): Promise<any> {
  const next = { ...doc, updatedAt: new Date().toISOString() };
  const [exists] = await getPool().query("SELECT id FROM `settings` WHERE id = 1");
  if ((exists as any[]).length) {
    await getPool().execute("UPDATE `settings` SET `data` = ? WHERE id = 1", [JSON.stringify(next)]);
  } else {
    await getPool().execute("INSERT INTO `settings` (id, `data`) VALUES (1, ?)", [JSON.stringify(next)]);
  }
  return next;
}

export function visible<T extends { visible?: boolean }>(rows: T[]): T[] {
  return rows.filter((r) => r.visible !== false);
}

export function byOrder<T extends { order?: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}
