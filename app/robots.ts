import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

const rules = { allow: "/", disallow: ["/admin", "/api"] }

// Explicit AI crawler entries so training/answer bots get the same access as search crawlers.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...rules },
      { userAgent: ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"], ...rules },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
