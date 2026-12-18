// A hard daily budget for the YouTube Data API, shared by every server instance.
// Every API call reserves its units here first, with an atomic Redis INCRBY, and
// is not sent when the day's total would pass DAILY_BUDGET. It fails closed: no
// Redis, a Redis error or a timeout all mean no YouTube call (the site serves its
// saved snapshot instead), so no instance count, retry or race can overspend.

/** Under Google's free 10,000 units a day, with headroom. */
export const DAILY_BUDGET = 9_500

export class QuotaError extends Error {}

/** Adds `units` to `key` and returns the new total. */
export type Counter = (key: string, units: number) => Promise<number>

const pacificDay = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" })

/** The quota day: Google resets YouTube quota at midnight Pacific time. */
export const quotaDay = (now: Date) => pacificDay.format(now)

/** Upstash Redis over REST. The key outlives its day, then expires on its own. */
const upstash: Counter = async (key, units) => {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new QuotaError("UPSTASH_REDIS_REST_URL/TOKEN not set, so YouTube calls are off")
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify([
      ["INCRBY", key, String(units)],
      ["EXPIRE", key, "172800"],
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) throw new QuotaError(`quota store ${res.status}`)
  const [incr] = (await res.json()) as { result?: unknown }[]
  if (typeof incr?.result !== "number") throw new QuotaError("quota store gave no count")
  return incr.result
}

/**
 * Reserves `units` of today's budget, or throws QuotaError. Units are counted
 * even when the call that follows fails, so the count can only run high.
 */
export async function reserve(units: number, counter: Counter = upstash, now = new Date()): Promise<void> {
  if (!Number.isInteger(units) || units < 1) throw new QuotaError(`bad unit count ${units}`)
  let total: number
  try {
    total = await counter(`greenroamer:youtube-units:${quotaDay(now)}`, units)
  } catch (err) {
    throw err instanceof QuotaError ? err : new QuotaError(`quota store unreachable: ${(err as Error)?.message}`)
  }
  if (!(total <= DAILY_BUDGET)) throw new QuotaError(`YouTube budget spent for ${quotaDay(now)} (${total}/${DAILY_BUDGET} units)`)
}
