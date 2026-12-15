import type { Country } from "@/lib/film"

// Places named in the channel's own film titles, per country.
export const COUNTRY_ORDER: ReadonlyArray<{ code: Exclude<Country, "xx">; name: string; places: string }> = [
  { code: "lk", name: "Sri Lanka", places: "Ella · Galle · Kumana · Jaffna" },
  { code: "it", name: "Italy", places: "Lake Como · Milan · Rome · Livigno" },
  { code: "ch", name: "Switzerland", places: "Grindelwald · Interlaken · Zürich" },
]
