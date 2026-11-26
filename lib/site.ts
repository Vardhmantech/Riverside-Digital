import { readCollection, byOrder, visible, getSettingsDoc } from "./store";

/* Public content changes only from /admin, so one read serves every page
   for a minute: far fewer queries and DB connections per hour. */
const TTL_MS = 60_000;
let cached: { at: number; data: Promise<Awaited<ReturnType<typeof loadPublicContent>>> } | null = null;

export function getPublicContent() {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    const data = loadPublicContent();
    cached = { at: Date.now(), data };
    data.catch(() => { if (cached?.data === data) cached = null; }); // never cache a failure
  }
  return cached.data;
}

async function loadPublicContent() {
  const [pages, services, portfolio, clients, stats, testimonials, settings] = await Promise.all([
    readCollection<any>("page_content"),
    readCollection<any>("services"),
    readCollection<any>("portfolio"),
    readCollection<any>("clients"),
    readCollection<any>("stats"),
    readCollection<any>("testimonials"),
    getSettingsDoc(),
  ]);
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
