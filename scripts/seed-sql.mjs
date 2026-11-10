/**
 * One-time setup: create all tables in MySQL and seed them from data/*.json.
 * Run:  node scripts/seed-sql.mjs          (seed; only INSERTs missing rows)
 *       node scripts/seed-sql.mjs --force  (reconcile: data/*.json overwrites rows)
 * Reads MYSQL_* envs, or .env.
 * Column names kept in step with lib/sql-schema.ts (single source: SQL_COLS).
 * After this, the app only ever reads/writes MySQL — data/*.json stays as a
 * local backup and is no longer used at runtime.
 */
import mysql from "mysql2/promise";
import fs from "node:fs/promises";
import path from "node:path";

// Load .env without a dependency.
try {
  const envText = await fs.readFile(new URL("../.env", import.meta.url), "utf8");
  for (const line of envText.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const host = process.env.MYSQL_HOST || "srv1090.hstgr.io";
const port = Number(process.env.MYSQL_PORT || 3306);
const user = process.env.MYSQL_USER;
const password = process.env.MYSQL_PASSWORD;
const database = process.env.MYSQL_DATABASE;
if (!user || !password || !database) {
  console.error("Set MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE (and MYSQL_HOST) in .env first.");
  process.exit(1);
}

const DDL = [
  `CREATE TABLE IF NOT EXISTS admins (
    id VARCHAR(64) PRIMARY KEY, email VARCHAR(160) NOT NULL, name VARCHAR(160),
    passwordHash VARCHAR(100), googleOnly TINYINT(1) NULL,
    createdAt VARCHAR(40), lastLoginAt VARCHAR(40), extra JSON,
    UNIQUE KEY uq_admins_email (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS page_content (
    id VARCHAR(64) PRIMARY KEY, page VARCHAR(40), section VARCHAR(60),
    kicker VARCHAR(255), headline VARCHAR(255), body TEXT, pullLine VARCHAR(255),
    buttonLabel VARCHAR(160), buttonLink VARCHAR(255), secondaryLabel VARCHAR(160),
    secondaryLink VARCHAR(255), linkLabel VARCHAR(160), linkHref VARCHAR(255),
    email VARCHAR(160), note VARCHAR(255), privacy VARCHAR(512),
    tagline VARCHAR(255), legal VARCHAR(255),
    \`order\` INT NULL, visible TINYINT(1) NULL,
    ticker JSON, steps JSON, items JSON, facts JSON, sampleScores JSON, socials JSON,
    extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(64) PRIMARY KEY, slug VARCHAR(120), title VARCHAR(255),
    summary TEXT, description TEXT, included JSON, audience TEXT,
    image VARCHAR(512), \`order\` INT NULL, visible TINYINT(1) NULL, extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS portfolio (
    id VARCHAR(64) PRIMARY KEY, client VARCHAR(255), slug VARCHAR(120), sector VARCHAR(80),
    serviceTags JSON, headlineMetric VARCHAR(80), metricLabel VARCHAR(255),
    challenge TEXT, approach TEXT, results JSON, testimonialId VARCHAR(64),
    heroImage VARCHAR(512), featured TINYINT(1) NULL, visible TINYINT(1) NULL,
    \`order\` INT NULL, extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS clients (
    id VARCHAR(64) PRIMARY KEY, name VARCHAR(255), logo VARCHAR(512), sector VARCHAR(80),
    featured TINYINT(1) NULL, visible TINYINT(1) NULL, \`order\` INT NULL, extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS stats (
    id VARCHAR(64) PRIMARY KEY, \`value\` VARCHAR(80), label VARCHAR(255),
    client VARCHAR(255), \`order\` INT NULL, extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS testimonials (
    id VARCHAR(64) PRIMARY KEY, quote TEXT, person VARCHAR(160), role VARCHAR(160),
    company VARCHAR(255), featured TINYINT(1) NULL, extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS leads (
    id VARCHAR(64) PRIMARY KEY, type VARCHAR(40), name VARCHAR(255), email VARCHAR(160),
    company VARCHAR(255), website VARCHAR(255), service VARCHAR(255), budget VARCHAR(120),
    message TEXT, status VARCHAR(40), notes TEXT, createdAt VARCHAR(40), extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS audits (
    id VARCHAR(64) PRIMARY KEY, input VARCHAR(512), normalized VARCHAR(512),
    email VARCHAR(160), scores JSON, quickWins JSON, createdAt VARCHAR(40), extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS media (
    id VARCHAR(64) PRIMARY KEY, file VARCHAR(512), alt VARCHAR(255), size INT NULL,
    type VARCHAR(80), credit VARCHAR(255), createdAt VARCHAR(40), extra JSON
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS settings (
    id TINYINT PRIMARY KEY, \`data\` JSON NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

const pool = mysql.createPool({
  host, port, user, password, database,
  charset: "utf8mb4", connectTimeout: 10000, connectionLimit: 4,
});

// --force: overwrite DB rows with the data/*.json values (reconcile server
// edits — e.g. content changed directly on the server — into the database).
const FORCE = process.argv.includes("--force");

const DATA_DIR = path.resolve(process.cwd(), "data");
const RUN = ["admins", "page_content", "services", "portfolio", "clients", "stats", "testimonials", "leads", "audits", "media"];

try {
  for (const sql of DDL) await pool.query(sql);
  console.log(`tables ready on ${host}/${database}`);

  for (const name of RUN) {
    let rows;
    try {
      rows = JSON.parse(await fs.readFile(path.join(DATA_DIR, `${name}.json`), "utf8"));
    } catch { rows = []; }
    let inserted = 0;
    for (const row of rows) {
      if (!row || !row.id) continue;
      const { seedExtra, cols } = split(name, row);
      const keys = ["id", ...cols.map(([c]) => c)];
      const vals = [row.id, ...cols.map(([, v]) => v), Object.keys(seedExtra).length ? JSON.stringify(seedExtra) : null];
      const colSql = keys.map((c) => `\`${c}\``).join(", ");
      let sql;
      if (FORCE) {
        // only typed columns + extra are known in SQL; unmatched JSON-only
        // fields live inside extra either way
        const tail = cols.map(([c]) => [`\`${c}\``, `VALUES(\`${c}\`)`]);
        sql = `INSERT INTO \`${name}\` (${colSql}) VALUES (${keys.map(() => "?").join(", ")})
ON DUPLICATE KEY UPDATE ${[...tail, ["extra", "VALUES(`extra`)"]].map(([c, v]) => `${c}=${v}`).join(", ")}`;
      } else {
        sql = `INSERT IGNORE INTO \`${name}\` (${colSql}) VALUES (${keys.map(() => "?").join(", ")})`;
      }
      await pool.query(sql, vals);
      inserted++;
    }
    console.log(`${name}: ${inserted} rows ${FORCE ? "upserted" : "seeded"}`);
  }
  // settings singleton
  let settings = {};
  try { settings = JSON.parse(await fs.readFile(path.join(DATA_DIR, "settings.json"), "utf8")); } catch {}
  if (FORCE) {
    await pool.query(
      `INSERT INTO settings (id, \`data\`) VALUES (1, ?)
ON DUPLICATE KEY UPDATE \`data\` = VALUES(\`data\`)`,
      [JSON.stringify(Array.isArray(settings) ? settings[0] ?? {} : settings)]
    );
  } else {
    await pool.query(
      "INSERT IGNORE INTO settings (id, `data`) VALUES (1, ?)",
      [JSON.stringify(Array.isArray(settings) ? settings[0] ?? {} : settings)]
    );
  }
  console.log("settings: 1 row seeded");

  const [counts] = await pool.query(`
    SELECT (SELECT COUNT(*) FROM page_content) AS pages,
           (SELECT COUNT(*) FROM services) AS services,
           (SELECT COUNT(*) FROM portfolio) AS portfolio,
           (SELECT COUNT(*) FROM clients) AS clients,
           (SELECT COUNT(*) FROM stats) AS stats,
           (SELECT COUNT(*) FROM testimonials) AS testimonials,
           (SELECT COUNT(*) FROM admins) AS admins,
           (SELECT COUNT(*) FROM settings) AS settings`);
  console.log("counts:", JSON.stringify(counts[0]));
  console.log("SEEDED OK");
} catch (e) {
  console.error("SEED FAILED:", e.message);
  process.exit(1);
} finally {
  await pool.end();
}

/** Split a JSON doc into typed columns (column list matches lib/sql-schema.ts). */
function split(name, row) {
  const MAPS = {
    admins: { email: "s", name: "s", passwordHash: "s", googleOnly: "b", createdAt: "s", lastLoginAt: "s" },
    page_content: {
      page: "s", section: "s", kicker: "s", headline: "s", body: "s", pullLine: "s",
      buttonLabel: "s", buttonLink: "s", secondaryLabel: "s", secondaryLink: "s",
      linkLabel: "s", linkHref: "s", email: "s", note: "s", privacy: "s", tagline: "s", legal: "s",
      order: "n", visible: "b", ticker: "j", steps: "j", items: "j", facts: "j", sampleScores: "j", socials: "j",
    },
    services: { slug: "s", title: "s", summary: "s", description: "s", included: "j", audience: "s", image: "s", order: "n", visible: "b" },
    portfolio: {
      client: "s", slug: "s", sector: "s", serviceTags: "j", headlineMetric: "s", metricLabel: "s",
      challenge: "s", approach: "s", results: "j", testimonialId: "s", heroImage: "s",
      featured: "b", visible: "b", order: "n",
    },
    clients: { name: "s", logo: "s", sector: "s", featured: "b", visible: "b", order: "n" },
    stats: { value: "s", label: "s", client: "s", order: "n" },
    testimonials: { quote: "s", person: "s", role: "s", company: "s", featured: "b" },
    leads: { type: "s", name: "s", email: "s", company: "s", website: "s", service: "s", budget: "s", message: "s", status: "s", notes: "s", createdAt: "s" },
    audits: { input: "s", normalized: "s", email: "s", scores: "j", quickWins: "j", createdAt: "s" },
    media: { file: "s", alt: "s", size: "n", type: "s", credit: "s", createdAt: "s" },
  };
  const map = MAPS[name] ?? {};
  const extra = {};
  const cols = [];
  for (const [k, v] of Object.entries(row)) {
    if (k === "id") continue;
    const type = map[k];
    if (!type) { extra[k] = v; continue; }
    if (type === "b") cols.push([k, v === true ? 1 : v === false ? 0 : null]);
    else if (type === "n") cols.push([k, v == null || v === "" ? null : Number(v)]);
    else if (type === "j") cols.push([k, v == null ? null : JSON.stringify(v)]);
    else cols.push([k, v == null ? null : String(v)]);
  }
  return { cols, seedExtra: extra };
}
