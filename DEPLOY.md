# Deploy guide — Hostinger Business/Cloud shared (Node.js panel)

One Next.js app serves everything — deck, pages, `/admin`, `/api` — on a single
domain. Deploy from the GitHub repo (source only: `node_modules/`, `.next/` and
`data/*.json` are git-ignored; the app seeds the CMS on first boot).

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
nano .env          # fill: NEXT_PUBLIC_SITE_URL, ADMIN_JWT_SECRET, SEED_ADMIN_EMAIL/PASSWORD,
                   # SMTP_*, OPENAI_API_KEY  — BEFORE first start (seeding uses them)
npm ci
npm run build
```

Then Node.js panel → **Restart**. First boot creates `data/*.json` (CMS defaults
+ admin user). Log in at `/admin` with `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`,
then change the password right away: **Settings → Change your password** (applies
immediately). It stores a bcrypt hash in `data/admins.json` — the seed env vars
only matter while that file is absent.

## Redeploy (after changing code or content in the repo)

```bash
git stash            # protect locally-edited CMS data (admin-made changes live here)
git pull
git stash pop        # re-apply server data; resolve conflicts if warned
npm ci
npm run build
```

Then Node.js panel → **Restart**. `data/` persists across deploys — the app only
seeds files that are missing, never overwrites existing ones.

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
- **502 / app not starting** → check the panel error log; usually a missing
  build (run `npm run build`) or wrong startup file (must be `server.js`).
- **Contact emails not sending** → SMTP_* wrong; port 465 needs the Hostinger
  email account created in hPanel.
- **Audit returns an error** → `OPENAI_API_KEY` missing/invalid.
