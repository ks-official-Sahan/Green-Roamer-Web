"use client"

import Link from "next/link"
import { useEffect } from "react"
import { Returned } from "@/components/site/returned"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <Returned
      code="500"
      title="Something tore on the way"
      body="This page failed to load. Try again. If it keeps happening, tell us on the help page."
      actions={
        <>
          <button type="button" onClick={reset} className="pill pill-primary press">
            Try again
          </button>
          <Link href="/support" className="pill pill-quiet press">
            Open the help page
          </Link>
        </>
      }
    />
  )
}
