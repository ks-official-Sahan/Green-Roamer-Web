import Link from "next/link"
import type { CSSProperties } from "react"
import { Play } from "lucide-react"
import { getCatalogue } from "@/lib/youtube"
import { CHANNEL_URL, SUBSCRIBE_URL } from "@/lib/links"
import { splitTitle, hasSinhala } from "@/lib/film"
import { Stamp, Strip, watchPath, LegendLine } from "@/components/site/stamp"
import { SectionHead } from "@/components/site/section"
import { Ridges } from "@/components/site/ridges"
import { Ledger } from "@/components/site/ledger"
import { YouTubeMark } from "@/components/site/icons"
import { COUNTRY_ORDER } from "@/components/site/countries"

// Rebuild hourly; the YouTube fetches share the same hour-long cache.
export const revalidate = 21600

const LONG_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo" })
const postmarkLong = (iso: string) => LONG_DATE.format(new Date(iso))

export default async function Home() {
  const catalogue = await getCatalogue()
  const { films, shorts } = catalogue
  const [newest, ...rest] = films
  const { primary, secondary } = splitTitle(newest.title)

  const byCountry = COUNTRY_ORDER.map((c) => ({ ...c, films: films.filter((f) => f.legend.country === c.code) })).filter(
    (c) => c.films.length,
  )

  return (
    <>
      {/* First viewport: the newest film as a large stamp, one hook, one main action. */}
      <section aria-labelledby="hook" className="album-rule relative overflow-hidden">
        <Ridges seed={1.3} paper="background" fade={[0, 96]} className="absolute inset-x-0 top-0 h-[26rem] w-full md:inset-0 md:h-full md:[mask-image:linear-gradient(90deg,#000_45%,rgb(0_0_0/.45)_60%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 sm:px-6 md:grid-cols-[1.2fr_1fr] md:gap-14 md:pb-20 md:pt-14">
          <div className="pr-4 pt-6 sm:pr-8">
            <Stamp film={newest} size="hero" priority />
          </div>
          <div>
            <h1 id="hook" className="display text-[40px] sm:text-[56px]">
              A walking channel from Sri Lanka
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
              Long walks through Sri Lanka, Italy and Switzerland, filmed as they happen and told in Sinhala.
            </p>
            <div className="mt-8">
              <p lang={hasSinhala(primary) ? "si" : undefined} className="text-xl font-semibold leading-snug">
                {primary}
              </p>
              {secondary && <p className="mt-1 text-[15px] text-muted-foreground">{secondary}</p>}
              <p className="mt-2 text-[13px] text-muted-foreground">Newest film, posted {postmarkLong(newest.publishedAt)}</p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={watchPath(newest.id)} className="pill pill-primary press">
                <Play className="fill-current" aria-hidden="true" />
                Watch the film
              </Link>
              <a
                href={SUBSCRIBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-[17px] font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                Subscribe
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="latest" className="pt-6">
        <SectionHead id="latest" title="Latest walks" more={{ href: "/videos", label: "All films" }} />
        <Strip label="Latest films" className="mt-6">
          {rest.slice(0, 10).map((f, i) => (
            <li key={f.id} className="w-[78vw] max-w-[320px] sm:w-[300px]" style={{ "--i": i } as CSSProperties}>
              <Stamp film={f} size="strip" />
            </li>
          ))}
        </Strip>
      </section>

      <section aria-labelledby="places" className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <h2 id="places" className="display text-[28px] sm:text-4xl">
          Where we have walked
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {byCountry.map((c) => (
            <li key={c.code}>
              <Link
                href={`/destinations#${c.code}`}
                className="stamp group block outline-offset-4"
                style={{ "--ink": `var(--ink-${c.code})` } as CSSProperties}
              >
                <span aria-hidden className="perforated stamp-lift block transition-transform duration-300 ease-spring group-hover:-translate-y-1 group-active:scale-[0.985]">
                  <span className="block bg-paper p-2.5">
                    <span className="duotone block aspect-video overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube still, already sized */}
                      <img src={c.films[0].thumb} alt="" width={480} height={360} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    </span>
                    <span className="flex items-end justify-between gap-3 pt-2 text-[hsl(var(--ink))]">
                      <LegendLine legend={c.films[0].legend} className="text-[15px]" />
                      <span className="display text-4xl leading-none">{c.films.length}</span>
                    </span>
                  </span>
                </span>
                <span className="mt-3 block text-[15px] font-semibold">
                  {c.films.length} {c.films.length === 1 ? "film" : "films"} from {c.name}
                </span>
                <span className="mt-1 block text-[13px] text-muted-foreground">{c.places}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {shorts.length > 0 && (
        <section aria-labelledby="shorts" className="pt-24">
          <SectionHead id="shorts" title="Shorts" lead="A minute or less, for the walk to work." more={{ href: "/shorts", label: "All Shorts" }} />
          <Strip label="Latest Shorts" className="mt-6">
            {shorts.slice(0, 10).map((f, i) => (
              <li key={f.id} className="w-[40vw] max-w-[200px] sm:w-[190px]" style={{ "--i": i } as CSSProperties}>
                <Stamp film={f} size="portrait" />
              </li>
            ))}
          </Strip>
        </section>
      )}

      <section aria-labelledby="ledger" className="mx-auto grid max-w-6xl gap-10 px-4 pt-24 sm:px-6 md:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 id="ledger" className="display text-[28px] sm:text-4xl">
            The album so far
          </h2>
          <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-muted-foreground">
            The channel’s own numbers from YouTube, counted exactly. Nothing is rounded up.
          </p>
        </div>
        <Ledger catalogue={catalogue} />
      </section>

      {/* The last screen, on purpose: an empty hinge waiting for the next stamp. */}
      <section aria-labelledby="next" className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <div className="grid items-center gap-10 rounded-[28px] bg-surface p-6 sm:p-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="mx-auto w-48 sm:w-56" aria-hidden="true">
            <div className="grid aspect-[4/5] place-items-center rounded-[4px] border-2 border-dashed border-foreground/25 bg-background/60">
              <span className="text-center">
                <span className="display block text-6xl text-foreground/30">?</span>
                <span className="legend mt-2 block text-[12px] text-muted-foreground">Next walk</span>
              </span>
            </div>
          </div>
          <div>
            <h2 id="next" className="display text-[32px] sm:text-5xl">
              Save a space for the next stamp
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
              New walks go up on YouTube first. Subscribe and the next one lands in your feed the day it is posted.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="pill pill-primary press">
                <YouTubeMark />
                Subscribe on YouTube
              </a>
              <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="pill pill-quiet press">
                Open the channel
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
