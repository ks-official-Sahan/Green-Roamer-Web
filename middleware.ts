import { NextResponse, type NextRequest } from "next/server"
import { parseBasicAuth, safeEqual } from "@/lib/basic-auth"

// Server-side gate for /admin/* and /api/dev/env. Fails closed: 404 until both env vars are set.
export async function middleware(req: NextRequest) {
  const user = process.env.ADMIN_BASIC_USER
  const pass = process.env.ADMIN_BASIC_PASSWORD
  const noStore = { "Cache-Control": "no-store" }
  if (!user || !pass) return new NextResponse(null, { status: 404, headers: noStore })

  const creds = parseBasicAuth(req.headers.get("authorization"))
  // Both compares always run, so neither result short-circuits the other.
  const userOk = await safeEqual(creds?.user ?? "", user)
  const passOk = await safeEqual(creds?.pass ?? "", pass)
  if (creds && userOk && passOk) return NextResponse.next()

  return new NextResponse("Unauthorized", {
    status: 401,
    headers: { ...noStore, "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"' },
  })
}

export const config = {
  matcher: ["/admin/:path*", "/api/dev/env"],
}
