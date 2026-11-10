# Deploy guide — Hostinger Business/Cloud shared (Node.js panel)

One Next.js app serves everything — deck, pages, `/admin`, `/api` — on a single
domain. Deploy from the GitHub repo (source only: `node_modules/`, `.next/`,
`.env` and `data/*.json` are git-ignored).

**Live data now lives in MySQL (Hostinger Databases → Remote MySQL
`srv1090.hstgr.io`, database `u389649113_riversidedemo`).** The app reads and
writes only MySQL; the JSON files in `data/` are a legacy backup and are only
touched by the one-time seed script.

## Panel values (hPanel → Advanced → Node.js → Create application)

| Field | Value |
| --- | --- |
| Node version | 20.x |
| Application framework | Next.js (preset) — or Custom with the startup file below |
| Application startup file | `server.js` (repo root) |
| Application mode | Production |
| Application URL | temporary `*.hostingersite.com` subdomain first; real domain later |

## Server setup (SSH)

Enable SSH in hPanel (Advanced → SSH access), then in the application root:

```bash
git clone <your-org-repo-url> .
cp .env.example .env
nano .env          # fill: NEXT_PUBLIC_SITE_URL, ADMIN_JWT_SECRET, SMTP_*, OPENAI_API_KEY
                   # plus the MySQL block below — BEFORE first start
npm ci
node scripts/seed-sql.mjs    # one-time: creates the tables + seeds from data/*.json
npm run build
```

MYSQL_* environment variables (values live in hPanel → Databases):

```bash
MYSQL_HOST=82.25.121.102
MYSQL_PORT=3306
MYSQL_USER=u389649113_riversidedemo
MYSQL_PASSWORD=********
MYSQL_DATABASE=u389649113_riversidedemo
```

**Remote MySQL allowlist (hPanel → Databases → Remote MySQL):** the panel must
allow the connecting IP. Add BOTH:

- the app server's outbound IP (check it from SSH: `curl -s https://api.ipify.org`),
- your own office/home IP when running `npm run build` or the seed script locally.

If both the app and the database run on the same Hostinger server, still add the
server IP — remote MySQL applies the list to network connections.

**Reconcile the server's data into the DB during the first MySQL deploy:**
`data/*.json` on the server may hold edits that never reached Git (e.g. rich
copy made live in the admin). After `git pull`, run:

```bash
node scripts/seed-sql.mjs --force   # data/*.json overwrites matching DB rows
```

Without `--force` the script only inserts rows that do not exist yet
(INSERT IGNORE), never overwriting.

Then Node.js panel → **Restart**. Log in at `/admin` with the seed admin
(`SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`) **only on a fresh database** — after
the first password change, the account in `admins` (MySQL) is the only one
(source of truth); the SEED_* env vars are no longer used at runtime.

## Redeploy

```bash
git pull
npm ci
npm run build
```

Then Node.js panel → **Restart**. Content now persists in MySQL across deploys;
there is nothing in Git to merge per deploy. `npm run build` needs the MySQL
allowlist (above) because public pages are prerendered from the database.

## Connecting the real domain later

1. Point the domain to Hostinger (nameservers if bought elsewhere), or add it in
   Websites.
2. Node.js panel → the app → **assign the domain** (replace the subdomain).
3. Install the SSL certificate, force HTTPS.
4. Update in `.env`: `NEXT_PUBLIC_SITE_URL` (and `GOOGLE_REDIRECT_URI` if used),
   then Restart.

## Common issues

- **Build fails / killed (out of memory)** → shared plans can OOM on build.
  Fallback: build locally (`npm ci && npm run build`), then upload the repo's
  `.next/` folder via SFTP alongside the source, and only run `node server.js`
  on the server.
- **`max_user_connections` exceeded (75)** → the build's parallel prerender
  workers each keep ≤2 MySQL connections (pool is configured for that). If you
  see this, make sure no other heavy hosts/DB sessions are active while
  building; the dev/preview app counts toward the same limit.
- **Access denied for user …@your-ip** → your IP is not in the Remote MySQL
  allowlist (or the password differs); add the IP exactly as shown.
- **502 / app not starting** → check the panel error log; usually a missing
  build (run `npm run build`) or wrong startup file (must be `server.js`).
- **Contact emails not sending** → SMTP_* wrong; port 465 needs the Hostinger
  email account created in hPanel.
- **Audit returns an error** → `OPENAI_API_KEY` missing/invalid.
