// Server-only: the channel catalogue. Live from the YouTube Data API when
// YOUTUBE_API_KEY is set, otherwise (or on any API failure) the saved snapshot
// in data/green-roamer-data.ts. Only the small Film/Channel shapes reach the client.
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { QuotaError, reserve } from "@/lib/youtube-quota"
import { greenRoamerData, type VideoData } from "@/data/green-roamer-data"
import { legendFor, filmFromApi, ytThumb, SHORT_MAX_SECONDS, type ApiVideo, type Film } from "@/lib/film"

export const YOUTUBE_TAG = "youtube"
export { CHANNEL_URL, SUBSCRIBE_URL } from "@/lib/links"

export type { Film }

export type Channel = {
  title: string
  avatar: string
  subscribers: number | null
  views: number
  videos: number
  source: "live" | "snapshot"
  asOf: string
}

// Descriptions stay server-side, keyed by video id: they are long and only the watch page and sitemap need them.
export type Catalogue = { channel: Channel; films: Film[]; shorts: Film[]; descriptions: Record<string, string> }

const MAX_PAGES = 4

function fromSnapshot(v: VideoData): Film {
  return {
    id: v.videoId,
    title: v.title,
    thumb: v.thumbnail || ytThumb(v.videoId, "hqdefault"),
    thumbLarge: ytThumb(v.videoId, "sddefault"),
    publishedAt: v.uploadDate,
    seconds: v.durationSeconds,
    views: Number.parseInt(v.viewCount, 10) || 0,
    short: v.durationSeconds <= SHORT_MAX_SECONDS,
    legend: legendFor(`${v.title} ${v.locationHints ?? ""} ${(v.tags ?? []).join(" ")}`),
  }
}

const newestFirst = (a: Film, b: Film) => b.publishedAt.localeCompare(a.publishedAt)

function split(all: Film[]): Pick<Catalogue, "films" | "shorts"> {
  const seen = new Set<string>()
  const unique = all.filter((f) => !seen.has(f.id) && seen.add(f.id)).sort(newestFirst)
  return { films: unique.filter((f) => !f.short), shorts: unique.filter((f) => f.short) }
}

function snapshot(): Catalogue {
  const { channelInfo, videos, shorts } = greenRoamerData
  const all = [...videos, ...shorts].map(fromSnapshot)
  const parts = split(all)
  return {
    channel: {
      title: channelInfo.title,
      avatar: "/brand/green-roamer.jpg",
      subscribers: channelInfo.stats.hiddenSubscriberCount ? null : Number(channelInfo.stats.subscriberCount),
      views: Number(channelInfo.stats.viewCount),
      videos: Number(channelInfo.stats.videoCount),
      source: "snapshot",
      asOf: [...parts.films, ...parts.shorts].reduce((d, f) => (f.publishedAt > d ? f.publishedAt : d), channelInfo.creationDate),
    },
    ...parts,
    descriptions: Object.fromEntries([...videos, ...shorts].map((v) => [v.videoId, v.description ?? ""])),
  }
}

// channels, playlistItems and videos list calls cost 1 unit each, whatever the parts.
const UNITS_PER_CALL = 1

// Every call spends from the shared daily budget first (lib/youtube-quota.ts). Not
// cached per fetch: a cache hit would still be counted, so the whole catalogue is cached below.
async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  await reserve(UNITS_PER_CALL)
  const qs = new URLSearchParams({ ...params, key: process.env.YOUTUBE_API_KEY! })
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${qs}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  })
  if (!r.ok) throw new Error(`YouTube ${path} ${r.status}`)
  return r.json() as Promise<T>
}

async function live(): Promise<Catalogue> {
  const ch = await yt<{
    items?: Array<{
      snippet: { title: string }
      statistics: { viewCount: string; subscriberCount?: string; hiddenSubscriberCount: boolean; videoCount: string }
      contentDetails: { relatedPlaylists: { uploads: string } }
    }>
  }>("channels", { part: "snippet,statistics,contentDetails", forHandle: "GreenRoamer" })
  const c = ch.items?.[0]
  if (!c) throw new Error("YouTube channel not found")

  const ids: string[] = []
  let pageToken = ""
  for (let page = 0; page < MAX_PAGES; page++) {
    const pl = await yt<{ items: Array<{ contentDetails: { videoId: string } }>; nextPageToken?: string }>("playlistItems", {
      part: "contentDetails",
      playlistId: c.contentDetails.relatedPlaylists.uploads,
      maxResults: "50",
      ...(pageToken && { pageToken }),
    })
    ids.push(...pl.items.map((i) => i.contentDetails.videoId))
    if (!pl.nextPageToken) break
    pageToken = pl.nextPageToken
  }

  const films: Film[] = []
  const descriptions: Record<string, string> = {}
  for (let i = 0; i < ids.length; i += 50) {
    const batch = await yt<{ items: ApiVideo[] }>("videos", {
      part: "snippet,contentDetails,statistics",
      id: ids.slice(i, i + 50).join(","),
    })
    for (const v of batch.items) {
      const film = filmFromApi(v)
      if (film) films.push(film)
      descriptions[v.id] = v.snippet.description ?? ""
    }
  }

  return {
    channel: {
      title: c.snippet.title,
      avatar: "/brand/green-roamer.jpg",
      subscribers: c.statistics.hiddenSubscriberCount ? null : Number(c.statistics.subscriberCount ?? 0),
      views: Number(c.statistics.viewCount),
      videos: Number(c.statistics.videoCount),
      source: "live",
      asOf: new Date().toISOString(),
    },
    ...split(films),
    descriptions,
  }
}

// At most one live fetch every six hours per cache, at most 9 units each. A thrown error is not cached, so the next render retries.
const cachedLive = unstable_cache(live, ["youtube-live"], { revalidate: 21600, tags: [YOUTUBE_TAG] })

// Reading this gives the page being rendered a lifetime of an hour, so a failure is not kept for six.
const retryInAnHour = unstable_cache(async () => true, ["youtube-retry"], { revalidate: 3600 })

// One catalogue per request.
export const getCatalogue = cache(async (): Promise<Catalogue> => {
  if (!process.env.YOUTUBE_API_KEY) return snapshot()
  try {
    return await cachedLive()
  } catch (err) {
    if (err instanceof QuotaError) console.warn("[youtube] no API call, serving the saved snapshot:", err.message)
    else console.error("[youtube] live fetch failed, serving the saved snapshot:", err)
    await retryInAnHour()
    return snapshot()
  }
})

export const tinyThumb = (id: string) => ytThumb(id, "default")
