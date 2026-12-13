"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, Github, Linkedin, Mail, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { GitHubData as GH } from "@/lib/github"

// sahansachintha.com is down; the .vercel.app address is the live portfolio.
const PORTFOLIO = "https://sahansachintha.vercel.app"
const CV = `${PORTFOLIO}/cv`
const GITHUB = "https://github.com/ks-official-sahan"
const EMAIL = "mailto:ks.official.sahan@gmail.com"
const WHATSAPP =
  "https://wa.me/94768701148?text=Hello%20Sahan.%20I%20want%20to%20contact%20you.%20I%20saw%20your%20portfolio%20from%20Green%20Roamer."

// Fixed locale and zone so server and every visitor render the same date.
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

const EVENT_LABEL: Record<string, string> = {
  PushEvent: "Pushed to",
  CreateEvent: "Created",
  PullRequestEvent: "Pull request in",
  IssuesEvent: "Issue in",
  WatchEvent: "Starred",
  ForkEvent: "Forked",
  ReleaseEvent: "Released",
}

const LINK = "underline-offset-4 hover:underline hover:text-primary transition-colors"

export default function DeveloperClient({ initial }: { initial?: GH }) {
  const [gh, setGh] = useState<GH | undefined>(initial)
  const [fetchError, setFetchError] = useState(false)

  // Refresh every minute while the tab is visible; keep the last good data on failure.
  useEffect(() => {
    const load = () => {
      if (document.hidden) return
      fetch("/api/dev/github")
        .then((r) => {
          if (!r.ok) throw new Error(`/api/dev/github ${r.status}`)
          return r.json()
        })
        .then((d: GH) => {
          if (!d.error) setGh(d)
          setFetchError(!!d.error)
        })
        .catch(() => setFetchError(true))
    }
    // The server render failed: retry now instead of waiting a minute.
    if (!initial?.repos) load()
    const id = setInterval(load, 60_000)
    document.addEventListener("visibilitychange", load)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", load)
    }
  }, [initial])

  const error = fetchError || (gh?.error && !gh?.repos)
  const user = gh?.user
  const work = (gh?.pinned?.length ? gh.pinned : gh?.repos ?? []).slice(0, 6)
  const events = (gh?.events ?? []).filter((e) => e.repo?.name).slice(0, 8)

  const contacts = [
    { name: "GitHub", href: user?.html_url ?? GITHUB, Icon: Github },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/sahan-sachintha", Icon: Linkedin },
    { name: "Email", href: EMAIL, Icon: Mail },
    { name: "WhatsApp", href: WHATSAPP, Icon: MessageCircle },
  ]

  return (
    <div className="px-4 sm:px-6">
      <section className="container-width grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="text-4xl md:text-6xl font-bold text-gradient">Sahan Sachintha</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-prose">
            Full-stack software engineer at Datalake Creative, based in Sri Lanka and available for remote work. I
            designed and built this site for Green Roamer, and I build web and mobile products, from the first sketch
            to production.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">
                See my portfolio
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={CV} target="_blank" rel="noopener noreferrer">
                Read my CV
              </a>
            </Button>
          </div>
        </div>

        <ul className="lg:col-span-4 lg:col-start-9 divide-y divide-border/50 border-y border-border/50">
          {contacts.map(({ name, href, Icon }) => (
            <li key={name}>
              <a
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex min-h-14 items-center gap-4 transition-colors hover:text-primary"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="flex-1">{name}</span>
                <ArrowUpRight
                  className="size-4 shrink-0 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-width grid gap-10 border-t border-border/50 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-2xl md:text-4xl font-bold">Selected work</h2>
          <p className="mt-4 text-muted-foreground">
            {user
              ? `${user.public_repos} public repositories on GitHub, ${user.followers} followers.`
              : "Public repositories on GitHub."}
          </p>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6 divide-y divide-border/50">
          {work.map((r) => (
            <li key={r.id} className="py-5">
              <h3 className="text-lg font-semibold">
                <a className={`inline-flex min-h-11 items-center md:min-h-0 ${LINK}`} href={r.html_url} target="_blank" rel="noopener noreferrer">
                  {r.name}
                </a>
              </h3>
              {r.description ? <p className="mt-1 text-muted-foreground">{r.description}</p> : null}
              <p className="mt-1 text-sm text-muted-foreground">
                {[r.language, `updated ${day(r.updated_at)}`].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
          {!work.length ? (
            <li className="py-5 text-muted-foreground">
              {error ? "GitHub did not answer. Try again shortly." : "No public repositories yet."}
            </li>
          ) : null}
        </ol>
      </section>

      <section className="container-width grid gap-10 border-t border-border/50 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-2xl md:text-4xl font-bold">Recent activity</h2>
          <p className="mt-4 text-muted-foreground">Public GitHub events, refreshed every minute.</p>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6 divide-y divide-border/50">
          {events.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-x-3 py-2">
              <span className="text-muted-foreground">{EVENT_LABEL[e.type] ?? e.type.replace("Event", "")}</span>
              <a className={`inline-flex min-h-11 items-center break-all ${LINK}`} href={`https://github.com/${e.repo.name}`} target="_blank" rel="noopener noreferrer">
                {e.repo.name}
              </a>
              <time className="ml-auto text-sm text-muted-foreground" dateTime={e.created_at}>
                {day(e.created_at)}
              </time>
            </li>
          ))}
          {!events.length ? (
            <li className="py-4 text-muted-foreground">{error ? "GitHub did not answer. Try again shortly." : "No recent public activity."}</li>
          ) : null}
        </ol>
      </section>
    </div>
  )
}
