import { SITE_URL } from "@/lib/seo";
import type { MetadataRoute } from "next";

// Bump when page content or metadata changes; a false "today" makes Google ignore it.
const UPDATED = "2026-12-26";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const urls: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/services`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/portfolio`, lastModified: UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/audit`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/contact`, lastModified: UPDATED, changeFrequency: "yearly", priority: 0.8 },
    { url: `${base}/privacy`, lastModified: UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: UPDATED, changeFrequency: "yearly", priority: 0.3 },
  ];
  return urls;
}
