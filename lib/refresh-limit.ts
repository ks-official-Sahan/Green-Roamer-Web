import { redis } from "./upstash.ts"

// Five minutes keeps a refresh button held down all day well inside the YouTube budget
// (288 refreshes at up to 9 units each, of 9,500).
export const GAP_SECONDS = 300
const KEY = "greenroamer:refresh"

let nextAllowed = 0

/**
 * Seconds until a refresh is allowed, or 0 when this caller may refresh now. The lock is one
 * Redis key shared by every instance (SET NX EX, so only one caller can win). Without Redis
 * the limit is per instance; the daily budget (youtube-quota.ts) still stops any overspend.
 */
export async function claimRefresh(run = redis, now = Date.now()): Promise<number> {
  if (nextAllowed > now) return Math.ceil((nextAllowed - now) / 1000)
  // Taken before the await, so two calls in one instance cannot both pass.
  nextAllowed = now + GAP_SECONDS * 1000
  try {
    const [set, ttl] = await run([
      ["SET", KEY, "1", "NX", "EX", String(GAP_SECONDS)],
      ["TTL", KEY],
    ])
    if (set?.result === "OK") return 0
    const wait = Number(ttl?.result) > 0 ? Number(ttl.result) : GAP_SECONDS
    nextAllowed = now + wait * 1000
    return wait
  } catch (err) {
    console.warn("[refresh] shared limit unavailable, limiting this instance only:", (err as Error)?.message)
    return 0
  }
}
