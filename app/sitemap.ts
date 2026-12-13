import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

const PUBLIC_PATHS = ["", "/explore", "/videos", "/shorts", "/destinations", "/about", "/feedback", "/support", "/donate", "/contact"]

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path || "/"}`, priority: path ? 0.7 : 1 })),
    { url: `${SITE_URL}/developer`, priority: 0.3 },
  ]
}
