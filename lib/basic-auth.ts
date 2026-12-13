// Edge-safe helpers for the HTTP Basic gate in middleware.ts (no node: imports).

/** Returns the decoded user and password from an `Authorization: Basic` header, or null. */
export function parseBasicAuth(header: string | null): { user: string; pass: string } | null {
  const match = header?.match(/^basic\s+(\S+)$/i)
  if (!match) return null
  let decoded: string
  try {
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0))
    decoded = new TextDecoder().decode(bytes)
  } catch {
    return null
  }
  // Split on the first colon only: the password may contain colons.
  const i = decoded.indexOf(":")
  if (i < 0) return null
  return { user: decoded.slice(0, i), pass: decoded.slice(i + 1) }
}

/** Constant-time string equality: hash both sides, then compare every byte with no early exit. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder()
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ])
  const x = new Uint8Array(ha)
  const y = new Uint8Array(hb)
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}
