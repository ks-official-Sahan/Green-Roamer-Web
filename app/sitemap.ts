import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"
import { getCatalogue } from "@/lib/youtube"
import { embedUrl, summary } from "@/lib/film"

export const revalidate = 21600

const PUBLIC_PATHS = ["", "/explore", "/videos", "/shorts", "/destinations", "/about", "/feedback", "/support", "/donate", "/contact"]

// Next writes video titles and descriptions into the XML as given, so escape them here.
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { films, shorts, descriptions } = await getCatalogue()
  const newest = [...films, ...shorts].reduce((d, f) => (f.publishedAt > d ? f.publishedAt : d), "")
  const listPages = new Set(["", "/videos", "/shorts", "/explore", "/destinations"])

  return [
    ...PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path || "/"}`, ...(listPages.has(path) && newest && { lastModified: newest }) })),
    { url: `${SITE_URL}/developer` },
    // One watch page per film and Short; each embeds its YouTube player, which is what Google indexes as the video.
    ...[...films, ...shorts].map((f) => ({
      url: `${SITE_URL}/watch/${f.id}`,
      lastModified: f.publishedAt,
      videos: [
        {
          title: xml(f.title.slice(0, 100)),
          thumbnail_loc: f.thumbLarge,
          description: xml(summary(descriptions[f.id] ?? "", f.title, 2048)),
          player_loc: embedUrl(f.id),
          duration: Math.min(Math.max(Math.round(f.seconds), 1), 28800),
          publication_date: f.publishedAt,
          ...(f.views > 0 && { view_count: f.views }),
        },
      ],
    })),
  ]
}
