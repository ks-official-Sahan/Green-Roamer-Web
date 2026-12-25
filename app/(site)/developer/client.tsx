"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { ArrowUpRight, Github, Linkedin, Mail, MessageCircle, Star } from "lucide-react"
import type { GitHubData as GH } from "@/lib/github"
import { activity } from "@/lib/github-activity"

// sahansachintha.com is down; the .vercel.app address is the live portfolio.
const PORTFOLIO = "https://sahansachintha.vercel.app"
const CV = `${PORTFOLIO}/cv`
const CASE_STUDY = `${PORTFOLIO}/works/green-roamer`
const GITHUB = "https://github.com/ks-official-sahan"
const OWNER = "ks-official-Sahan"
const SOURCE = "https://github.com/ks-official-Sahan/Green-Roamer-Web"
const LINKEDIN = "https://www.linkedin.com/in/sahan-sachintha"
const EMAIL = "mailto:ks.official.sahan@gmail.com"
const WHATSAPP =
  "https://wa.me/94768701148?text=Hello%20Sahan.%20I%20want%20to%20contact%20you.%20I%20saw%20your%20portfolio%20from%20Green%20Roamer."
// Fixed, so the portrait still shows when GitHub does not answer.
// Same headshot as the portfolio, so every page shows one face.
const PORTRAIT = "https://sahansachintha.vercel.app/me/sahan-card.jpg"

// Fixed locale and zone so server and every visitor render the same date.
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

const external = { target: "_blank", rel: "noopener noreferrer" } as const

// What the page you are reading is made of. Every line is true of this repository.
const COLOPHON = [
  { label: "Framework", value: "Next.js 15 and React 19, rendered on the server" },
  { label: "Films and figures", value: "YouTube Data API, refreshed every hour" },
  { label: "Watching", value: "A page and a player for every film, listed in a video sitemap" },
  { label: "Hill scenes", value: "WebGL2 shaders, written by hand" },
  { label: "Interface motion", value: "CSS only, and it stands still when you ask for less motion" },
]

type Weeks = NonNullable<GH["contributions"]>["weeks"]
const CELL = 11
const GAP = 3
const LEVEL = ["opacity-[0.08]", "opacity-30", "opacity-55", "opacity-80", "opacity-100"]

// A year of contributions as GitHub draws it: one column per week, Sunday on top.
function Calendar({ weeks, total }: { weeks: Weeks; total: number }) {
  const max = Math.max(1, ...weeks.flat().map((d) => d.count))
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)))
  const width = weeks.length * (CELL + GAP) - GAP
  const height = 7 * (CELL + GAP) - GAP
  return (
    // Right-to-left scroll so a narrow screen opens on the newest weeks.
    <div className="overflow-x-auto [direction:rtl]">
      <svg
        role="img"
        aria-label={`${total.toLocaleString("en-GB")} contributions in the last year, one square per day`}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="[direction:ltr]"
      >
        {weeks.map((week, x) =>
          week.map((d) => (
            <rect
              key={d.date}
              x={x * (CELL + GAP)}
              y={new Date(`${d.date}T00:00:00Z`).getUTCDay() * (CELL + GAP)}
              width={CELL}
              height={CELL}
              rx={2.5}
              className={`fill-foreground ${LEVEL[level(d.count)]}`}
            >
              <title>{`${d.count} on ${day(d.date)}`}</title>
            </rect>
          )),
        )}
      </svg>
    </div>
  )
}

export default function DeveloperClient({ initial }: { initial?: GH }) {
  const [gh, setGh] = useState<GH | undefined>(initial)
  const [failed, setFailed] = useState(false)

  // GitHub data is cached for six hours, so there is nothing to poll. Retry once only when the server render missed it.
  useEffect(() => {
    if (initial?.repos) return
    fetch("/api/dev/github")
      .then((r) => r.json() as Promise<GH>)
      .then((d) => (d.error ? setFailed(true) : setGh(d)))
      .catch(() => setFailed(true))
  }, [initial])

  const error = failed || (gh?.error && !gh?.repos)
  const work = (gh?.pinned?.length ? gh.pinned : gh?.repos ?? []).slice(0, 6)
  const lines = activity(gh?.events, OWNER, day)
  const span = lines.length > 1 && lines[0].day !== lines.at(-1)!.day ? `${lines.at(-1)!.day} to ${lines[0].day}` : lines[0]?.day

  const contacts = [
    { name: "GitHub", href: gh?.user?.html_url ?? GITHUB, Icon: Github },
    { name: "LinkedIn", href: LINKEDIN, Icon: Linkedin },
    { name: "Email", href: EMAIL, Icon: Mail },
  ]

  return (
    <div className="pb-24">
      {/* Who, then the one thing to do. */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 md:grid-cols-[1fr_auto] md:gap-16 lg:pt-24">
        <div className="max-w-2xl">
          <h1 className="display text-[44px] leading-[1.02] sm:text-7xl">Sahan Sachintha</h1>
          <p className="mt-3 text-[19px] font-semibold text-primary sm:text-xl">Full-stack software engineer</p>
          <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
            I designed and built this site for Green Roamer. I work at Datalake Creative in Sri Lanka, take on remote
            work, and build web and mobile products from the first sketch to production.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={PORTFOLIO} {...external} rel="me noopener noreferrer" className="pill pill-primary press">
              See my portfolio
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </a>
            <a href={CV} {...external} className="pill pill-quiet press">
              Read my CV
            </a>
            <a href={CASE_STUDY} {...external} className="pill pill-quiet press">
              Read the case study
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-1" aria-label="Elsewhere">
            {contacts.map(({ name, href, Icon }) => (
              <li key={name}>
                <a href={href} {...(href.startsWith("mailto:") ? {} : external)} className="chip press text-muted-foreground hover:text-foreground">
                  <Icon className="size-[18px]" aria-hidden="true" />
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* A portrait held in the album by paper corners: a photograph, so not a stamp. */}
        <figure className="mount relative mx-auto w-[min(72vw,300px)] rotate-[1.5deg] md:mx-0 md:w-[300px]">
          <div className="relative">
          <div
            className="duotone stamp-lift aspect-[4/5] overflow-hidden rounded-[4px]"
            style={{ "--ink": "var(--ink-lk)" } as CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- GitHub serves the avatar already sized. */}
            <img src={PORTRAIT} alt="Sahan Sachintha" width={300} height={375} loading="eager" decoding="async" className="h-full w-full object-cover object-[50%_30%]" />
          </div>
            <span aria-hidden="true" className="mount-corner -left-1.5 -top-1.5" />
            <span aria-hidden="true" className="mount-corner -right-1.5 -top-1.5 rotate-90" />
            <span aria-hidden="true" className="mount-corner -bottom-1.5 -right-1.5 rotate-180" />
            <span aria-hidden="true" className="mount-corner -bottom-1.5 -left-1.5 -rotate-90" />
          </div>
          <figcaption className="mt-4 text-center text-[13px] text-muted-foreground">Sri Lanka, open to remote work</figcaption>
        </figure>
      </section>

      {/* The work, as a ruled index: name first, then what it is, then the facts. */}
      <section aria-labelledby="work" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="work" className="display text-[28px] sm:text-4xl">
            Selected work
          </h2>
          <a href={gh?.user?.html_url ?? GITHUB} {...external} className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary">
            {gh?.user ? `All ${gh.user.public_repos} repositories` : "All repositories"}
            <ArrowUpRight className="size-[18px] transition-transform duration-300 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
        <ol className="mt-6 grid border-t border-foreground/15 md:grid-cols-2 md:gap-x-10">
          {work.map((r) => (
            <li key={r.id} className="border-b border-foreground/10">
              <a href={r.html_url} {...external} className="group -mx-3 flex h-full flex-col rounded-2xl px-3 py-5 transition-colors hover:bg-foreground/[0.04]">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 break-words text-[19px] font-semibold group-hover:text-primary">{r.name}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
                </span>
                {r.description && <span className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">{r.description}</span>}
                <span className="tabular mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                  {r.language && <span>{r.language}</span>}
                  {r.stargazers_count > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="size-3.5" aria-hidden="true" />
                      {r.stargazers_count}
                      <span className="sr-only">{r.stargazers_count === 1 ? "star" : "stars"}</span>
                    </span>
                  )}
                  <span>Updated {day(r.updated_at)}</span>
                </span>
              </a>
            </li>
          ))}
          {!work.length && (
            <li className="py-6 text-muted-foreground md:col-span-2">
              {error ? "GitHub did not answer, so the list is missing for now. It comes back within the hour." : "No public repositories yet."}
            </li>
          )}
        </ol>
      </section>

      {gh?.contributions && (
        <section aria-labelledby="year" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="year" className="display text-[28px] sm:text-4xl">
              A year on GitHub
            </h2>
            <p className="tabular text-[15px] text-muted-foreground">
              {gh.contributions.total.toLocaleString("en-GB")} contributions in the last year
            </p>
          </div>
          <div className="mt-6 border-y border-foreground/15 py-6">
            <Calendar weeks={gh.contributions.weeks} total={gh.contributions.total} />
          </div>
        </section>
      )}

      <div className="mx-auto mt-24 grid max-w-6xl gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
        {/* The proof is the page you are on. */}
        <section aria-labelledby="colophon">
          <h2 id="colophon" className="display text-[28px] sm:text-4xl">
            How this site is made
          </h2>
          <dl className="mt-6 divide-y divide-foreground/10 border-y border-foreground/15">
            {COLOPHON.map((c) => (
              <div key={c.label} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="text-[15px] font-semibold">{c.label}</dt>
                <dd className="text-[15px] leading-relaxed text-muted-foreground">{c.value}</dd>
              </div>
            ))}
          </dl>
          <a href={SOURCE} {...external} className="group mt-4 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary">
            Read the source on GitHub
            <ArrowUpRight className="size-[18px] transition-transform duration-300 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </section>

        {/* Recent public work, grouped so a busy day reads as one line. */}
        <section aria-labelledby="activity">
          <h2 id="activity" className="display text-[28px] sm:text-4xl">
            Lately on GitHub
          </h2>
          <ol className="mt-6 divide-y divide-foreground/10 border-y border-foreground/15">
            {lines.map((l, i) => (
              <li key={l.key} className="flex flex-wrap items-baseline gap-x-2 py-3 text-[15px]">
                <span className="text-muted-foreground">{l.text}</span>
                <a href={l.url} {...external} title={l.repo} className="inline-flex min-h-11 items-center break-all font-semibold underline-offset-4 hover:text-primary hover:underline md:min-h-0">
                  {l.short}
                </a>
                {/* Each day is printed once, at the top of its run. */}
                {l.day !== lines[i - 1]?.day && (
                  <time dateTime={l.at} className="tabular ml-auto text-[13px] text-muted-foreground">
                    {l.day}
                  </time>
                )}
              </li>
            ))}
            {!lines.length && (
              <li className="py-4 text-muted-foreground">{error ? "GitHub did not answer. Activity comes back within the hour." : "No public activity lately."}</li>
            )}
          </ol>
          {span && <p className="mt-4 text-[13px] text-muted-foreground">Public events from {span}, refreshed every hour.</p>}
        </section>
      </div>

      {/* End on the ask: one way to start, one quieter way. */}
      <section aria-labelledby="hire" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="rounded-[28px] bg-surface p-6 sm:p-10 md:flex md:items-center md:justify-between md:gap-10">
          <div className="max-w-xl">
            <h2 id="hire" className="display text-[28px] sm:text-4xl">
              Have something to build?
            </h2>
            <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
              Websites, apps and the systems behind them. Tell me what you have in mind.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <a href={WHATSAPP} {...external} className="pill pill-primary press">
              <MessageCircle className="size-5" aria-hidden="true" />
              Message me on WhatsApp
            </a>
            <a href={EMAIL} className="pill pill-quiet press">
              Send an email
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
