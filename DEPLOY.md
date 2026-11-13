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

## Deploying over SSH (the repo is private — no git clone on the server)

Ship a tarball of tracked files plus a locally-built `.next` (the server cannot
build: the SWC rayon thread pool panics on Hostinger's shared cgroups — see
Common issues).

```powershell
# local, repo root
git archive -o riverside-deploy.tar.gz HEAD
npm run build                       # fresh production build first
tar -czf riverside-next.tar.gz .next
scp -i ~/.ssh/hostinger_deploy -P 65002 riverside-deploy.tar.gz riverside-next.tar.gz u389649113@62.72.28.23:~/
```

On the server, Hostinger's Node.js panel does NOT run `~/domains/<sub>/nodejs`
directly — it runs `~/domains/<sub>/hbuilds/current/nodejs` (`current` is a
symlink into `hbuilds/versions/<uuid>/`, which also carries a
`.metadata.json`). Deploy as a new version so the old one stays as rollback:

```bash
D=~/domains/olivedrab-sardine-103981.hostingersite.com   # app subdomain
UUID=<new-uuid>                                          # uuidgen or any unique id
V=$D/hbuilds/versions/$UUID
mkdir -p $V/nodejs $V/public_html
tar -xzf ~/riverside-deploy.tar.gz -C $V/nodejs
tar -xzf ~/riverside-next.tar.gz  -C $V/nodejs
printf {"build_id":"$UUID","node_version":20,"entry_file":"server.js","app_type":"express","package_manager":"npm"} > $V/.metadata.json
cp -a $D/nodejs/.env $V/nodejs/.env      # runtime secrets (never in git)
ln -sfn versions/$UUID $D/hbuilds/current
# bounce the supervisor — Restart button also works; tmp/restart.txt does NOT:
for p in $(pgrep -f lsnode:); do case $(readlink /proc/$p/cwd 2>/dev/null) in
  *olivedrab*) kill $p;; esac; done
```

The supervisor (`lsnode`) respawns the app from `current/nodejs` within seconds.
`.env` for production: same as local, but `MYSQL_HOST=srv1090.hstgr.io` and
`NEXT_PUBLIC_SITE_URL=https://<subdomain>`. Node 20 lives off-PATH on the
server: `export PATH=/opt/alt/alt-nodejs20/root/usr/bin:$PATH` (needed for
`npm ci`, which still runs fine server-side — only `npm run build` cannot).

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

Same tarball flow as above: fresh local build, new `hbuilds/versions/<uuid>`,
repoint `current`, kill the `lsnode` process (or panel → **Restart**). Content
persists in MySQL across deploys; there is nothing in Git to merge per deploy.
The local build does not touch MySQL, so no allowlist is needed for it — but
the deployed app must reach MySQL from the server (allowlist below).

## Optional env keys (all graceful — absent means the feature runs on fallbacks)

| Key | Effect |
| --- | --- |
| `OPENAI_API_KEY` | Audit scores/quick-wins get an LLM refinement pass (~$0.01/audit on OpenAI; free on Gemini/Groq). Without it the deterministic heuristics run alone. |
| `OPENAI_BASE_URL` / `OPENAI_MODEL` | Point the refinement at a free OpenAI-compatible provider instead of OpenAI. Gemini AI Studio: `https://generativelanguage.googleapis.com/v1beta/openai` + `gemini-2.5-flash`. Groq: `https://api.groq.com/openai/v1` + `llama-3.3-70b-versatile`. |
| `PAGESPEED_API_KEY` | Real Google PageSpeed (mobile) performance data in audits. Works keyless at low volume; the key raises the quota and the wait budget. |
| `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` | Turns on lead notifications AND the "Email me this report" delivery. Without SMTP both just log to console. |

## Connecting the real domain later

1. Point the domain to Hostinger (nameservers if bought elsewhere), or add it in
   Websites.
2. Node.js panel → the app → **assign the domain** (replace the subdomain).
3. Install the SSL certificate, force HTTPS.
4. Update in `.env`: `NEXT_PUBLIC_SITE_URL` (and `GOOGLE_REDIRECT_URI` if used),
   then Restart.

## Common issues

- **Server build panics — "The global thread pool has not been initialized."**
  → SWC's rayon pool on a 64-core host exceeds the account's cgroup limits
  (`RAYON_NUM_THREADS`/`SWC_NUM_THREADS` do not fix it). Don't build on the
  server: build locally and ship `.next` (procedure above).
- **Old app still served after replacing files** → `lsnode` keeps the old
  process in memory; killing it (or panel Restart) is the only way it re-reads
  `current`. Check which copy is live via `readlink /proc/<pid>/cwd`.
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
