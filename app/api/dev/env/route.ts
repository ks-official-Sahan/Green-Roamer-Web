import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// Variables the app reads. Only the name and whether it is set leave the server, never a value.
const NAMES = ["GITHUB_TOKEN", "NEXT_PUBLIC_SITE_URL"]

export async function GET() {
  return NextResponse.json(
    NAMES.map((name) => ({ name, set: !!process.env[name] })),
    { headers: { "Cache-Control": "no-store" } },
  )
}
