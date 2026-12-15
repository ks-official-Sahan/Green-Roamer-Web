"use server"

import { revalidateTag } from "next/cache"
import { YOUTUBE_TAG } from "@/lib/youtube"

// Per server instance; enough to stop a refresh button from draining the YouTube API quota.
let lastRefresh = 0
const MIN_GAP_MS = 60_000

export type RefreshResult = { ok: true } | { ok: false; reason: "snapshot" | "too-soon"; retryInSeconds?: number }

export async function refreshChannel(): Promise<RefreshResult> {
  if (!process.env.YOUTUBE_API_KEY) return { ok: false, reason: "snapshot" }
  const wait = lastRefresh + MIN_GAP_MS - Date.now()
  if (wait > 0) return { ok: false, reason: "too-soon", retryInSeconds: Math.ceil(wait / 1000) }
  lastRefresh = Date.now()
  revalidateTag(YOUTUBE_TAG)
  return { ok: true }
}
