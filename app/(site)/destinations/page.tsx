import type { Metadata } from "next"
import type { CSSProperties } from "react"
import { getCatalogue } from "@/lib/youtube"
import { PageTitle } from "@/components/site/section"
import { Stamp, LegendLine } from "@/components/site/stamp"
import { COUNTRY_ORDER } from "@/components/site/countries"
import { Hills } from "@/components/site/hills"

export const revalidate = 21600

export const metadata: Metadata = {
  title: "Places",
  description: "Green Roamer films by country: Sri Lanka, Italy and Switzerland.",
  alternates: { canonical: "/destinations" },
}

export default async function PlacesPage() {
  const { films, shorts } = await getCatalogue()
  const all = [...films, ...shorts]
  const countries = COUNTRY_ORDER.map((c) => ({ ...c, films: films.filter((f) => f.legend.country === c.code), shorts: shorts.filter((f) => f.legend.country === c.code) })).filter(
    (c) => c.films.length + c.shorts.length,
  )
  const elsewhere = all.filter((f) => f.legend.country === "xx")

  return (
    <>
      <div className="relative isolate">
        {/* The map behind the title, from lg up where the walk has room beside the text: faint under it, full strength to the right. */}
        <Hills
          seed={2.9}
          paper="background"
          fade={[0, 48]}
          head={0.5}
          across={0.8}
          wander={0.5}
          className="absolute inset-0 -z-10 hidden size-full lg:block [mask-image:linear-gradient(90deg,rgb(0_0_0/.3)_20%,#000_75%)]"
        />
        <PageTitle title="Places" lead="One album page per country. Pick a country to jump to its films.">
          <nav aria-label="Countries" className="mt-6 flex flex-wrap gap-2">
            {countries.map((c) => (
              <a key={c.code} href={`#${c.code}`} className="chip press">
                {c.name}
                <span className="tabular text-[13px] opacity-70">{c.films.length + c.shorts.length}</span>
              </a>
            ))}
          </nav>
        </PageTitle>
      </div>

      {countries.map((c) => (
        <section key={c.code} id={c.code} aria-labelledby={`${c.code}-h`} className="scroll-mt-20 pt-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-foreground/15 pb-4" style={{ "--ink": `var(--ink-${c.code})` } as CSSProperties}>
              <h2 id={`${c.code}-h`} className="display text-[32px] sm:text-5xl">
                {c.name}
              </h2>
              <LegendLine legend={c.films[0]?.legend ?? c.shorts[0].legend} className="text-lg text-[hsl(var(--ink))] dark:text-foreground" />
            </div>
            <p className="mt-3 text-[15px] text-muted-foreground">
              {c.places} · {c.films.length} {c.films.length === 1 ? "film" : "films"}{c.shorts.length ? `, ${c.shorts.length} ${c.shorts.length === 1 ? "Short" : "Shorts"}` : ""}
            </p>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {c.films.map((f) => (
                <li key={f.id}>
                  <Stamp film={f} />
                </li>
              ))}
            </ul>
            {c.shorts.length > 0 && (
              <>
                <h3 className="mt-14 text-[17px] font-semibold">Shorts from {c.name}</h3>
                <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
                  {c.shorts.map((f) => (
                    <li key={f.id}>
                      <Stamp film={f} size="portrait" />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      ))}

      {elsewhere.length > 0 && (
        <section aria-labelledby="xx-h" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
          <h2 id="xx-h" className="display border-b border-foreground/15 pb-4 text-[32px] sm:text-5xl">
            On the road
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
            {elsewhere.map((f) => (
              <li key={f.id} className={f.short ? undefined : "col-span-2"}>
                <Stamp film={f} size={f.short ? "portrait" : "grid"} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
