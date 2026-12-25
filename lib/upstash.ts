/** Runs commands on Upstash Redis over REST. Throws when it is not configured, down or slow. */
export async function redis(commands: string[][]): Promise<{ result?: unknown }[]> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error("UPSTASH_REDIS_REST_URL/TOKEN not set")
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) throw new Error(`Upstash ${res.status}`)
  return res.json()
}
