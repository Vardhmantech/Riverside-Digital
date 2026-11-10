/**
 * MySQL storage map — the single source of truth for how each collection
 * maps to SQL. lib/store.ts reads/writes through these definitions;
 * scripts/seed-sql.mjs generates the matching DDL (keep both in step).
 *
 * Types: "s" = string, "n" = number, "b" = boolean, "j" = JSON (arrays/objects).
 * Every table also has an `extra JSON` column that catches any field not
 * listed here (e.g. the `_prev` snapshot used by admin Restore) so unknown
 * fields survive the round trip.
 */
import type { CollectionName } from "./store";

export const SQL_TABLES: Record<CollectionName, string> = {
  admins: "admins",
  page_content: "page_content",
  services: "services",
  portfolio: "portfolio",
  clients: "clients",
  stats: "stats",
  testimonials: "testimonials",
  leads: "leads",
  audits: "audits",
  media: "media",
  settings: "settings",
};

export type ColType = "s" | "n" | "b" | "j";

export const SQL_COLS: Record<CollectionName, Record<string, ColType>> = {
  admins: {
    email: "s", name: "s", passwordHash: "s", googleOnly: "b",
    createdAt: "s", lastLoginAt: "s",
  },
  page_content: {
    page: "s", section: "s", kicker: "s", headline: "s", body: "s",
    pullLine: "s", buttonLabel: "s", buttonLink: "s", secondaryLabel: "s",
    secondaryLink: "s", linkLabel: "s", linkHref: "s", email: "s", note: "s",
    privacy: "s", tagline: "s", legal: "s",
    order: "n", visible: "b",
    ticker: "j", steps: "j", items: "j", facts: "j", sampleScores: "j", socials: "j",
  },
  services: {
    slug: "s", title: "s", summary: "s", description: "s", included: "j",
    audience: "s", image: "s", order: "n", visible: "b",
  },
  portfolio: {
    client: "s", slug: "s", sector: "s", serviceTags: "j",
    headlineMetric: "s", metricLabel: "s", challenge: "s", approach: "s",
    results: "j", testimonialId: "s", heroImage: "s",
    featured: "b", visible: "b", order: "n",
  },
  clients: { name: "s", logo: "s", sector: "s", featured: "b", visible: "b", order: "n" },
  stats: { value: "s", label: "s", client: "s", order: "n" },
  testimonials: { quote: "s", person: "s", role: "s", company: "s", featured: "b" },
  leads: {
    type: "s", name: "s", email: "s", company: "s", website: "s",
    service: "s", budget: "s", message: "s", status: "s", notes: "s", createdAt: "s",
  },
  audits: { input: "s", normalized: "s", email: "s", scores: "j", quickWins: "j", createdAt: "s" },
  media: { file: "s", alt: "s", size: "n", type: "s", credit: "s", createdAt: "s" },
  settings: {},
};
