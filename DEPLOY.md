# Deploy guide — Riverside Digital

**Live site:** https://lightblue-albatross-896828.hostingersite.com/
**Code source of truth:** this GitHub repo, branch `main`
(`github.com/Vardhmantech/Riverside-Digital`, private).

## The rule

The Hostinger account is owner-managed. The assistant's deploy job is
**commit + push to GitHub — nothing else.** No SSH, no SFTP, no server file
changes, no process restarts, no database dumps from the hosting box. Deploy
runs are triggered from hPanel by the owner.

## How a deploy reaches the live site

1. **Assistant:** verify locally (pages at 1728×864 and 390×844, no console
   errors, no horizontal overflow), `npm run build` passes, commit, push to
   `main`.
2. **Owner:** hPanel → Websites → the Node.js app for the live subdomain →
   **Deploy / Git deploy**. The panel clones `main`, builds on the server
   (standalone output, `server.js` entry), and restarts the app. If auto-deploy
   on push is enabled in the panel, step 2 happens by itself after every push.
3. **Verify:** `curl -s https://lightblue-albatross-896828.hostingersite.com/<route> | grep -c "<distinctive phrase>"` for each changed section.

The panel builds straight from the repo — no tarballs needed. The panel's Git
builds have succeeded repeatedly (three version dirs as of Nov 2026). If a
server build ever panics again (SWC/rayon on shared cgroups — the reason the
old SSH tarball flow existed), the fallback is uploading a locally built
`.next/` next to the source through the panel's file manager; do not go back
to SSH.

## Content (never ships with a deploy)

Content lives in MySQL — Hostinger Remote MySQL, `srv1090.hstgr.io`, database
`u389649113_riversidedemo`. The app reads and writes only MySQL; `data/*.json`
is a legacy git-ignored backup. Content edits go through the admin CMS at
`/admin` (hello@riverside.digital) or SQL scripts run locally against the
remote DB — the repo has no content to merge per deploy.

- Remote MySQL allowlist (hPanel → Databases → Remote MySQL) must contain the
  app server's IP **and** the office/home IP used for local DB scripts.
- `/admin` logins live in the `admins` table (source of truth after first
  setup); `SEED_ADMIN_*` env vars are only used on a fresh database.
- Keep DB credentials out of the repo — they live in the panel env / local
  `.env` (git-ignored).

## Environment variables (set in hPanel on the app — never in git)

| Key | Effect |
| --- | --- |
| `MYSQL_HOST` / `MYSQL_USER` / `MYSQL_PASSWORD` / `MYSQL_DATABASE` | Database connection — already configured via the panel. |
| `ADMIN_JWT_SECRET` | **Set a long random string.** Without it admin sessions fall back to a publicly-known dev default — a real hole on a live site. |
| `OPENAI_API_KEY` | Audit scores/quick-wins get an LLM refinement pass (free on Gemini/Groq). Without it the deterministic heuristics run alone. |
| `OPENAI_BASE_URL` / `OPENAI_MODEL` | Point the refinement at a free OpenAI-compatible provider. Gemini AI Studio: `https://generativelanguage.googleapis.com/v1beta/openai` + `gemini-2.5-flash`. Groq: `https://api.groq.com/openai/v1` + `llama-3.3-70b-versatile`. |
| `PAGESPEED_API_KEY` | Real Google PageSpeed (mobile) data in audits. Works keyless at low volume; the key raises the quota. |
| `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` | Turns on lead notifications AND "Email me this report" delivery. Without SMTP both just log to console. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used in emails/links; baked at build time. Update when the real domain is attached. |

## Connecting the real domain later (owner, in hPanel)

1. Point the domain to Hostinger (nameservers if bought elsewhere) or add it
   under Websites.
2. Node.js panel → the app → assign the domain (replacing the temporary
   subdomain).
3. Install SSL, force HTTPS.
4. Update `NEXT_PUBLIC_SITE_URL` in the panel env, redeploy.

## Common issues

- **Build fails / OOM on the server** → try again via the panel; if it keeps
  failing, use the local-build fallback described above.
- **`max_user_connections` exceeded (75)** → the app pool keeps ≤2 connections
  per worker; avoid heavy parallel DB scripts while the site is building.
- **Contact/audit emails not sending** → `SMTP_*` wrong or missing; port 465
  needs the Hostinger email account created in hPanel.
- **Audit returns an error** → `OPENAI_API_KEY` missing/invalid (engine still
  scores with local heuristics; only the refine step needs the key).
