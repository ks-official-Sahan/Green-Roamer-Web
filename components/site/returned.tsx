import Link from "next/link"
import type { ReactNode } from "react"

/** Error pages as a returned envelope: a cancelled stamp, a plain reason, and the way back. */
export function Returned({ code, title, body, actions }: { code: string; title: string; body: ReactNode; actions?: ReactNode }) {
  return (
    <section className="mx-auto grid max-w-4xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-[auto_1fr]">
      <div aria-hidden="true" className="perforated stamp-lift stamp-land mx-auto w-44 rotate-[-4deg] [--ink:var(--ink-xx)]">
        <div className="grid aspect-[4/5] place-items-center bg-[hsl(var(--ink))] text-[hsl(var(--paper))]">
          <span className="text-center">
            <span className="display block text-6xl">{code}</span>
            <span className="legend mt-2 block text-[12px]">Return to sender</span>
          </span>
        </div>
      </div>
      <div>
        <h1 className="display text-[36px] sm:text-5xl">{title}</h1>
        <div className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted-foreground">{body}</div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {actions}
          <Link href="/" className="pill pill-primary press">
            Back to the album
          </Link>
          <Link href="/videos" className="inline-flex min-h-11 items-center text-[17px] font-semibold underline decoration-foreground/30 underline-offset-4">
            Browse films
          </Link>
        </div>
      </div>
    </section>
  )
}
