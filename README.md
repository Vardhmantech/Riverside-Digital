# Riverside Digital — Next.js + Node.js

Ocean-wave themed site built end-to-end from the two spec files:
- `Riverside Digital — Website Architecture (1).html` → routes, admin, data, API, build order
- `Riverside Digital — Design Guidelines.html` → tokens, components, motion, voice, accessibility

## Stack
- Next.js 14 App Router (Node.js runtime), React 18, TypeScript
- JSON-file store in `./data` (swap to MongoDB via `MONGODB_URI` without changing routes — see `lib/store.ts`)
- Auth: httpOnly JWT cookie + Google OAuth (allowlisted emails only) + brute-force lockout
- AI audit: heuristic local engine + optional `OPENAI_API_KEY` refinement. Never invents scores.

## Routes
Public: `/ /services /portfolio /portfolio/:slug /about /audit /contact /privacy /terms` + 404.
Admin (same domain, `noindex`, not in sitemap): `/admin/login` → `/admin` with Dashboard, Pages, Services, Portfolio, Clients and proof, Leads, AI Audit, Media, Settings.

## Design
- Tokens from guidelines strictly: Abyss `#061A3A`, Current `#0B3C7A`, River `#38B6FF`, Foam `#BFE6FF`, Mist `#EAF4FB`, Paper `#F8F9FA`, Ink `#0F1720`, Spark `#FFB347` (rare).
- Fonts: Outfit (display, Garet fallback) + Figtree via `next/font` (self-hosted, `display:swap`).
- Ocean waves: hero animated SVG drift (subtle 2D, transform only), static dividers, cursor ripple hero-only desktop 600ms, marquee once per page, audit bars River on Abyss.
- Motion respects `prefers-reduced-motion`. Contrast follows the guideline table (River never text on white).

## Run
```powershell
Copy-Item .env.example .env
npm install
npm run dev
# open http://localhost:3000
# admin: http://localhost:3000/admin (seed from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
```

## Notes
- Save equals live: admin PUT calls `revalidatePath("/", "layout")` so public pages update instantly.
- Leads notify via SMTP when set, else log to console. CSV export at `/api/admin/leads?export=csv`.
- Uploads go to `public/uploads` with required alt text.
- `robots.ts` disallows `/admin` and `/api/admin`. Admin layout sets `noindex`.
