import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** Section heading with an optional "see all" link on the right, where people look for it. */
export function SectionHead({
  id,
  title,
  lead,
  more,
  className,
}: {
  id?: string
  title: string
  lead?: React.ReactNode
  more?: { href: string; label: string }
  className?: string
}) {
  return (
    <div className={cn("mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-2 px-4 sm:px-6", className)}>
      <div className="max-w-2xl">
        <h2 id={id} className="display text-[28px] sm:text-4xl">
          {title}
        </h2>
        {lead && <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground">{lead}</p>}
      </div>
      {more && (
        <Link href={more.href} className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary">
          {more.label}
          <ArrowRight className="size-[18px] transition-transform duration-300 ease-spring group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

/** Large page title that shrinks as you scroll while the top bar takes over its name. */
export function PageTitle({ title, lead, children }: { title: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
      <h1 className="large-title display text-[40px] sm:text-6xl">{title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-foreground sm:text-lg">{lead}</p>}
      {children}
    </header>
  )
}
