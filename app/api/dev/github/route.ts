import { NextResponse } from "next/server"
import { getGitHub } from "@/lib/github"

export const dynamic = "force-dynamic"

export async function GET() {
  const data = await getGitHub()
  return NextResponse.json(data, {
    status: data.error ? 502 : 200,
    headers: { "Cache-Control": data.error ? "no-store" : "public, s-maxage=60, stale-while-revalidate=600" },
  })
}
