// Pure helpers that turn a video record into what a stamp prints.
// No React, no Next: tested with node:test in lib/film.test.ts.

export type Country = "lk" | "it" | "ch" | "xx"

export type Legend = { country: Country; si: string | null; en: string }

export type Film = {
  id: string
  title: string
  thumb: string
  thumbLarge: string
  publishedAt: string
  seconds: number
  views: number
  short: boolean
  legend: Legend
}

// One item from the YouTube Data API videos.list (parts snippet, contentDetails, statistics).
export type ApiVideo = {
  id: string
  snippet: {
    title: string
    description?: string
    publishedAt: string
    tags?: string[]
    thumbnails: Record<string, { url: string } | undefined>
    liveBroadcastContent?: string
  }
  contentDetails: { duration: string }
  statistics: { viewCount?: string }
}

// shortcut: a film counts as a Short when it runs 60 s or less; the API has no Shorts flag. Upgrade if Shorts up to 3 min appear.
export const SHORT_MAX_SECONDS = 60

export const ytThumb = (id: string, size: "hqdefault" | "sddefault" | "default") => `https://i.ytimg.com/vi/${id}/${size}.jpg`

const LEGENDS: Record<Country, Legend> = {
  lk: { country: "lk", si: "ශ්‍රී ලංකා", en: "Sri Lanka" },
  it: { country: "it", si: "ඉතාලිය", en: "Italia" },
  ch: { country: "ch", si: "ස්විට්සර්ලන්තය", en: "Helvetia" },
  xx: { country: "xx", si: null, en: "On the road" },
}

// Ordered: European places first, because many European titles are written in Sinhala too.
// Latin names start on a word boundary ("capital" is not Italy); \b does not work on Sinhala letters, so those stay bare.
const RULES: Array<[Country, RegExp]> = [
  [
    "it",
    /\b(?:ital|dolomit|tuscan|toscan|milan|venice|venezia|maggiore|borromean|isola bella|livigno|florence|firenze|verona|bergamo|bormio|cinque terre)|\b(?:rome|roma|como|garda|pisa)\b|ඉතාලි/i,
  ],
  [
    "ch",
    /\b(?:switz|swiss|grindelwald|interlaken|lauterbrunnen|zermatt|lucerne|luzern|jungfrau|zurich|zürich|geneva|titlis|engelberg)|\b(?:bern|CH)\b|ස්විස්|ස්විට්/i,
  ],
  [
    "lk",
    /\b(?:sri ?lanka|lanka|kandy|jaffna|kumana|kudumbigala|horton|knuckles|sigiriya|nuwara|trinco|adam'?s peak|world'?s end)|\b(?:ella|galle)\b|ශ්‍රී ලංකා|යාපන|ශ්‍රී පාද/i,
  ],
]

const SINHALA = /[඀-෿]/

export function legendFor(text: string): Legend {
  for (const [code, re] of RULES) if (re.test(text)) return LEGENDS[code]
  // A Sinhala title with no European place is filmed at home.
  return SINHALA.test(text) ? LEGENDS.lk : LEGENDS.xx
}

export function hasSinhala(text: string): boolean {
  return SINHALA.test(text)
}

// "PT1H2M3S" -> 3723. Returns 0 for anything unparseable.
export function isoDurationToSeconds(iso: string | undefined | null): number {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? "")
  if (!m) return 0
  const [, d, h, min, s] = m.map((x) => Number(x ?? 0))
  return d * 86400 + h * 3600 + min * 60 + s
}

// Stamp denomination: "12:04", "1:02:03", or "0:45".
export function denomination(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`
}

// Fixed locale and time zone so server and browser print the same text (no hydration mismatch).
const POSTMARK = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Colombo" })

export function postmark(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? "" : POSTMARK.format(d).toUpperCase()
}

const COMPACT = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })
const FULL = new Intl.NumberFormat("en-GB")

export function compactCount(n: number | string): string {
  const v = typeof n === "string" ? Number.parseInt(n, 10) : n
  return Number.isFinite(v) ? COMPACT.format(v) : "0"
}

export function fullCount(n: number | string): string {
  const v = typeof n === "string" ? Number.parseInt(n, 10) : n
  return Number.isFinite(v) ? FULL.format(v) : "0"
}

// Split a "Sinhala : English" style title into a primary line and an optional English line.
export function splitTitle(title: string): { primary: string; secondary: string | null } {
  // Emoji (with their joiners and modifiers) and the trailing hashtag run are YouTube furniture, not captions.
  // A ZWJ is only dropped after an emoji: Sinhala conjuncts such as ශ්‍රී need theirs.
  let bare = title.replace(/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Modifier}|\uFE0F|\u20E3)\u200D?/gu, " ")
  const tags = bare.search(/#(?!\d)/)
  if (tags > 0) bare = bare.slice(0, tags)
  bare = bare.replace(/\s+/g, " ").replace(/[\s\-–|:·]+$/, "").trim()
  const t = bare || title.replace(/\s+/g, " ").trim()
  if (!hasSinhala(t)) return { primary: t, secondary: null }
  const parts = t.split(/\s[|:–-]\s|\s?\|\s?/).map((p) => p.trim()).filter(Boolean)
  const si = parts.filter(hasSinhala)
  const en = parts.filter((p) => !hasSinhala(p) && /[a-z]{3}/i.test(p))
  if (!si.length || !en.length) return { primary: t, secondary: null }
  return { primary: si.join(" · "), secondary: en.join(" · ") }
}

const WHATSAPP_NUMBER = "94762722174"

// Builds a wa.me link with the message prefilled; empty fields are left out.
export function whatsappLink(heading: string, fields: Record<string, string | undefined>): string {
  const lines = [heading, ...Object.entries(fields).filter(([, v]) => v && v.trim()).map(([k, v]) => `${k}: ${v!.trim()}`)]
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`
}

// Maps one API video to a Film. Scheduled premieres are not films yet: null.
export function filmFromApi(v: ApiVideo): Film | null {
  if (v.snippet.liveBroadcastContent === "upcoming") return null
  const seconds = isoDurationToSeconds(v.contentDetails.duration)
  const t = v.snippet.thumbnails
  return {
    id: v.id,
    title: v.snippet.title,
    thumb: t.high?.url ?? ytThumb(v.id, "hqdefault"),
    thumbLarge: t.maxres?.url ?? t.standard?.url ?? t.high?.url ?? ytThumb(v.id, "hqdefault"),
    publishedAt: v.snippet.publishedAt,
    seconds,
    views: Number(v.statistics.viewCount ?? 0),
    short: seconds > 0 && seconds <= SHORT_MAX_SECONDS,
    legend: legendFor(`${v.snippet.title} ${(v.snippet.tags ?? []).join(" ")}`),
  }
}

/** YouTube's player for one film; the watch page frames it and the sitemap and JSON-LD point to it. */
export const embedUrl = (id: string) => `https://www.youtube.com/embed/${id}`

/** ISO 8601 duration for VideoObject: 754 → "PT12M34S". */
export function isoDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s % 60 || !(h || m) ? `${s % 60}S` : ""}`
}

/** One plain sentence or two from a YouTube description, for meta tags: no links, hashtags or emoji. */
export function summary(description: string, fallback: string, max = 160): string {
  const text = description
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/#[^\s#]+/g, " ")
    .replace(/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Modifier}|️|⃣)‍?/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (!text) return fallback
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : cut.length)}…`
}
