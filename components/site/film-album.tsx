"use client"

import { useState, type CSSProperties } from "react"
import type { Country } from "@/lib/film"
import { Stamp, type StampFilm } from "./stamp"
import { COUNTRY_ORDER } from "./countries"
import { cn } from "@/lib/utils"

const FILTERS: ReadonlyArray<{ code: Country | "all"; label: string }> = [
  { code: "all", label: "All" },
  ...COUNTRY_ORDER.map(({ code, name }) => ({ code, label: name })),
]

/** Films grid with a few country chips. The list is small, so filtering happens on the page with no wait. */
export function FilmAlbum({ films, portrait = false }: { films: StampFilm[]; portrait?: boolean }) {
  const [country, setCountry] = useState<Country | "all">("all")
  const counts = Object.fromEntries(FILTERS.map((f) => [f.code, f.code === "all" ? films.length : films.filter((x) => x.legend.country === f.code).length]))
  const shown = country === "all" ? films : films.filter((f) => f.legend.country === country)

  return (
    <>
      <div role="group" aria-label="Filter by country" className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 sm:px-6">
        {FILTERS.filter((f) => counts[f.code] > 0).map((f) => (
          <button key={f.code} type="button" aria-pressed={country === f.code} onClick={() => setCountry(f.code)} className="chip press">
            {f.label}
            <span className="tabular text-[13px] opacity-70">{counts[f.code]}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {portrait ? "Shorts" : shown.length === 1 ? "film" : "films"} shown
      </p>
      <ul
        key={country}
        className={cn(
          "cascade mx-auto mt-10 grid max-w-6xl gap-x-6 gap-y-12 px-4 sm:px-6",
          portrait ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {shown.map((f, i) => (
          <li key={f.id} style={{ "--i": i } as CSSProperties}>
            <Stamp film={f} size={portrait ? "portrait" : "grid"} />
          </li>
        ))}
      </ul>
    </>
  )
}
