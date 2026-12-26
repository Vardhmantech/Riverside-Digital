import { SITE_URL } from "@/lib/seo";
import type { MetadataRoute } from "next";

// Named so it is clear these are welcome; a named group replaces "*", so the
// private paths are repeated for them.
const AI_AND_SEARCH = ["Googlebot", "Google-Extended", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Applebot", "Applebot-Extended", "DuckDuckBot"];
const PRIVATE = ["/admin", "/api/admin"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_AND_SEARCH, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
