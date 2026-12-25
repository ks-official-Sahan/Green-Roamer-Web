"use server"

import { revalidateTag } from "next/cache"
import { claimRefresh } from "@/lib/refresh-limit"
import { YOUTUBE_TAG } from "@/lib/youtube"

export type RefreshResult = { ok: true } | { ok: false; reason: "snapshot" | "too-soon"; retryInSeconds?: number }

export async function refreshChannel(): Promise<RefreshResult> {
  if (!process.env.YOUTUBE_API_KEY) return { ok: false, reason: "snapshot" }
  const wait = await claimRefresh()
  if (wait > 0) return { ok: false, reason: "too-soon", retryInSeconds: wait }
  revalidateTag(YOUTUBE_TAG)
  return { ok: true }
}
