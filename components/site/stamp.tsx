import Link from "next/link"
import type { CSSProperties } from "react"
import { denomination, hasSinhala, postmark, splitTitle, type Legend } from "@/lib/film"
import { cn } from "@/lib/utils"

// The props a stamp prints. A structural subset of Film, so client islands can pass plain objects.
export type StampFilm = {
  id: string
  title: string
  thumb: string
  thumbLarge?: string
  publishedAt: string
  seconds: number
  short: boolean
  legend: Legend
}

/** The film's page on this site: player, notes and what to watch next. */
export const watchPath = (id: string) => `/watch/${id}`

/** The same film on YouTube, for likes and comments. */
export const watchUrl = (f: Pick<StampFilm, "id" | "short">) =>
  f.short ? `https://www.youtube.com/shorts/${f.id}` : `https://www.youtube.com/watch?v=${f.id}`

const inkStyle = (f: StampFilm) => ({ "--ink": `var(--ink-${f.legend.country})` }) as CSSProperties

// Round cancellation mark: two rings, the channel name around the top, the date across the middle.
export function Postmark({ id, date, className, draw = true }: { id: string; date: string; className?: string; draw?: boolean }) {
  const text = postmark(date)
  return (
    <svg viewBox="0 0 120 120" className={cn("pointer-events-none select-none", className)} aria-hidden="true">
      <defs>
        <path id={`pm-${id}`} d="M 22 60 A 38 38 0 0 1 98 60" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="60" cy="60" r="52" pathLength="400" className={draw ? "draw-on" : undefined} style={{ "--len": 400 } as CSSProperties} />
        <circle cx="60" cy="60" r="34" strokeWidth="1.4" pathLength="400" className={draw ? "draw-on" : undefined} style={{ "--len": 400, "--draw-delay": "320ms" } as CSSProperties} />
      </g>
      <g fill="currentColor" fontFamily="inherit">
        <text fontSize="11" fontWeight="700" letterSpacing="2.4" style={{ fontVariationSettings: '"wdth" 70' }}>
          <textPath href={`#pm-${id}`} startOffset="50%" textAnchor="middle">
            GREEN ROAMER
          </textPath>
        </text>
        <text x="60" y="64" fontSize="11.5" fontWeight="700" textAnchor="middle" style={{ fontVariationSettings: '"wdth" 75' }}>
          {text}
        </text>
      </g>
    </svg>
  )
}

/** Bilingual legend printed in the stamp's ink: Sinhala first, Latin caps after. */
export function LegendLine({ legend, className }: { legend: Legend; className?: string }) {
  return (
    <span className={cn("flex min-w-0 flex-wrap items-baseline gap-x-1.5", className)}>
      {legend.si && (
        <span lang="si" className="shrink-0 font-semibold">
          {legend.si}
        </span>
      )}
      {legend.si && <span aria-hidden="true">·</span>}
      <span className="legend text-[max(0.8em,11px)]">{legend.en}</span>
    </span>
  )
}

type StampProps = {
  film: StampFilm
  /** hero: the first-viewport stamp; strip/grid: album rows; portrait: Shorts. */
  size?: "hero" | "strip" | "grid" | "portrait"
  priority?: boolean
  className?: string
  /** Index in a list, for the cascade stagger. */
  index?: number
  /** Optional caption override, e.g. a highlighted search match. */
  caption?: React.ReactNode
}

/**
 * A film as a perforated stamp: engraved-duotone still on stamp paper, legend and
 * denomination in the country's ink, postmarked with the upload date. The whole stamp
 * is one link to the film's watch page on this site.
 */
export function Stamp({ film, size = "grid", priority = false, className, index, caption }: StampProps) {
  const portrait = size === "portrait"
  const hero = size === "hero"
  const { primary, secondary } = splitTitle(film.title)
  const src = hero ? (film.thumbLarge ?? film.thumb) : film.thumb

  return (
    <Link
      href={watchPath(film.id)}
      className={cn("stamp group relative block rounded-[6px] outline-offset-4", className)}
      style={{ ...inkStyle(film), ...(index !== undefined ? ({ "--i": index } as CSSProperties) : null) }}
    >
      {/* The stamp face is decoration; the link is named by its caption and the sr-only line, so Sinhala keeps lang="si". */}
      <div
        aria-hidden="true"
        className={cn(
          "perforated stamp-lift transition-transform duration-300 ease-spring group-hover:-translate-y-1 group-active:translate-y-0 group-active:scale-[0.985]",
          hero && "[--perf-g:18px] [--perf-r:6px]",
        )}
      >
        <div className={cn("bg-paper", hero ? "p-3 sm:p-4" : "p-2.5")}>
          <div className={cn("duotone overflow-hidden", portrait ? "aspect-[9/14]" : "aspect-video")} data-color={hero || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- YouTube stills are already sized; next/image would pass them through unchanged. */}
            <img
              src={src}
              alt=""
              width={portrait ? 360 : 640}
              height={portrait ? 560 : 360}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              // Shorts stills are 4:3 frames with the 9:16 video pillarboxed; zoom past the bars.
              className={cn("h-full w-full object-cover", portrait && "scale-[1.2]")}
            />
          </div>
          <div
            className={cn(
              "flex justify-between text-[hsl(var(--ink))]",
              // Narrow Shorts stamps stack the legend over the denomination so neither half is cut.
              portrait ? "flex-col gap-1 pt-2 text-[12px]" : "items-end gap-3",
              hero ? "pt-3 text-base sm:text-lg" : !portrait && "pt-2 text-[13px]",
            )}
          >
            <LegendLine legend={film.legend} />
            <span
              className={cn("tabular shrink-0 font-bold leading-none", hero ? "text-3xl sm:text-4xl" : "text-lg", portrait && "self-end")}
              style={{ fontVariationSettings: '"wdth" 75' }}
            >
              {denomination(film.seconds)}
            </span>
          </div>
        </div>
      </div>
      <Postmark
        id={film.id}
        date={film.publishedAt}
        className={cn(
          "absolute text-[hsl(var(--postmark)/0.72)] mix-blend-multiply",
          hero ? "-right-2 -top-3 w-28 rotate-[-14deg] sm:-right-3 sm:-top-4 sm:w-32" : "-right-1 -top-2 w-20 rotate-[-12deg]",
        )}
        draw={hero}
      />
      {size !== "hero" && (
        <span className="mt-3 block px-0.5 [overflow-wrap:anywhere]">
          {caption ?? (
            <>
              <span lang={hasSinhala(primary) ? "si" : undefined} className="block text-[15px] font-semibold leading-snug text-foreground">
                {primary}
              </span>
              {secondary && <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{secondary}</span>}
            </>
          )}
        </span>
      )}
      <span className="sr-only">
        {hero && <span lang={hasSinhala(film.title) ? "si" : undefined}>{film.title}. </span>}
        {film.short ? "Short" : "Film"}, {denomination(film.seconds)}, posted {postmark(film.publishedAt).toLowerCase()}.
      </span>
    </Link>
  )
}

/** A glassine strip: one row of whole stamps that snap, with the next stamp peeking past the edge. */
export function Strip({ children, label, className }: { children: React.ReactNode; label: string; className?: string }) {
  return (
    <div className={cn("glassine", className)}>
      <ul aria-label={label} className="strip cascade">
        {children}
      </ul>
    </div>
  )
}
