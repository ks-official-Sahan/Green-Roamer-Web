"use client"

import { useDeferredValue, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { Search, X } from "lucide-react"
import { hasSinhala } from "@/lib/film"
import { Stamp, type StampFilm } from "./stamp"

const PICKS = ["Ella", "Galle", "Lake Como", "Grindelwald", "Kumana", "Train", "Milan", "Jaffna"]

// Lower-case, strip accents and collapse spaces, so "zurich", "Zürich" and " ZURICH " all match.
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim()

function highlight(text: string, q: string): ReactNode {
  if (!q) return text
  const i = norm(text).indexOf(q)
  // Accent stripping can shift indexes; only mark when the lengths still line up.
  if (i < 0 || norm(text).length !== text.length) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-highlight px-0.5 text-foreground">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

/** Search as you type over every film and Short. Tap a suggested place instead of typing. */
export function FilmSearch({ films }: { films: StampFilm[] }) {
  const [query, setQuery] = useState("")
  const deferred = useDeferredValue(query)
  const q = norm(deferred)

  const results = useMemo(() => {
    if (!q) return []
    const words = q.split(" ")
    return films.filter((f) => {
      const hay = norm(`${f.title} ${f.legend.en} ${f.legend.si ?? ""}`)
      return words.every((w) => hay.includes(w))
    })
  }, [films, q])

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-6 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          enterKeyHint="search"
          aria-label="Search films by place or title, in English or Sinhala"
          placeholder="A place, a title, or සිංහලෙන්"
          className="h-16 w-full rounded-full bg-card pl-14 pr-14 text-[17px] sm:text-xl border border-transparent shadow-[inset_0_0_0_1px_hsl(var(--input)),0_1px_2px_hsl(var(--shadow-color)/0.08)] outline outline-2 -outline-offset-2 outline-transparent transition-shadow duration-150 placeholder:text-muted-foreground focus:shadow-[inset_0_0_0_2px_hsl(var(--ring))] [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="press absolute right-3 top-1/2 -mt-[22px] grid size-11 place-items-center rounded-full transition-transform duration-300 ease-spring hover:bg-foreground/5"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2" aria-label="Suggested places">
        {PICKS.map((p) => (
          <button key={p} type="button" onClick={() => setQuery(p)} aria-pressed={norm(query) === norm(p)} className="chip press">
            {p}
          </button>
        ))}
      </div>

      <p className="mt-10 text-[15px] text-muted-foreground" aria-live="polite">
        {!q ? `${films.length} films and Shorts to search.` : results.length ? `${results.length} found for “${deferred}”` : `Nothing yet for “${deferred}”.`}
      </p>

      {q && results.length === 0 && (
        <p className="mt-2 max-w-lg text-[17px] leading-relaxed">
          Try a place name like Ella or Como, or ask for it on{" "}
          <a href="/feedback" className="font-semibold text-primary underline underline-offset-4">
            the feedback page
          </a>
          . Suggestions shape the next walk.
        </p>
      )}

      <ul className="cascade mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((f, i) => (
          <li key={f.id} style={{ "--i": i } as CSSProperties}>
            <Stamp
              film={f}
              caption={
                <span lang={hasSinhala(f.title) ? "si" : undefined} className="block text-[15px] font-semibold leading-snug">
                  {highlight(f.title, q)}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
