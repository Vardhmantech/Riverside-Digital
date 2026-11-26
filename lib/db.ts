import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

/** Lazy MySQL pool — all site data lives in MySQL (Hostinger). */
export function getPool(): mysql.Pool {
  if (pool) return pool;
  const { MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE } = process.env;
  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_PASSWORD || !MYSQL_DATABASE) {
    throw new Error(
      "MySQL is not configured. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD and MYSQL_DATABASE in the environment, then run scripts/seed-sql.mjs once."
    );
  }
  pool = mysql.createPool({
    host: MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    // build-time prerendering runs many worker processes in parallel, and
    // Hostinger caps max_user_connections per user (75) across everything —
    // keep this small so builds stay far under the cap
    connectionLimit: 2,
    maxIdle: 2,
    // keep idle connections open (10 min) instead of reconnecting every minute
    idleTimeout: 600_000,
    charset: "utf8mb4",
    connectTimeout: 10000,
    enableKeepAlive: true,
  });
  return pool;
}
