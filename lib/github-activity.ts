// Turns raw GitHub events into short, readable lines: runs of the same thing
// in the same repository on the same day collapse into one line with a count.
import type { GitHubData } from "./github"

type Event = NonNullable<GitHubData["events"]>[number]

export type ActivityLine = {
  key: string
  /** "Pushed 3 times to", ready to sit before the repository name. */
  text: string
  repo: string
  /** Repository name without the owner when the owner is the profile's own. */
  short: string
  url: string
  day: string
  /** Newest event in the run, for <time dateTime>. */
  at: string
}

const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? `${/^[aeiou]/.test(one) ? "an" : "a"} ${one}` : `${n} ${many}`)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function phrase(e: Event, n: number): string {
  const act = e.action ? cap(e.action) : "Updated"
  switch (e.type) {
    case "PushEvent":
      return n === 1 ? "Pushed to" : `Pushed ${n} times to`
    case "IssueCommentEvent":
      return n === 1 ? "Commented on an issue in" : `Left ${n} comments in`
    case "IssuesEvent":
      return `${act} ${plural(n, "issue")} in`
    case "PullRequestEvent":
      return `${act} ${plural(n, "pull request")} in`
    case "PullRequestReviewEvent":
    case "PullRequestReviewCommentEvent":
      return n === 1 ? "Reviewed a pull request in" : `Left ${n} reviews in`
    case "CreateEvent":
      return e.ref === "repository" ? "Created" : `Created ${plural(n, e.ref ?? "branch", e.ref === "branch" ? "branches" : undefined)} in`
    case "DeleteEvent":
      return `Deleted ${plural(n, e.ref ?? "branch", e.ref === "branch" ? "branches" : undefined)} in`
    case "WatchEvent":
      return "Starred"
    case "ForkEvent":
      return "Forked"
    case "ReleaseEvent":
      return n === 1 ? "Published a release of" : `Published ${n} releases of`
    case "PublicEvent":
      return "Open-sourced"
    default:
      // "GollumEvent" and future types: the name without "Event", split into words.
      return `${e.type.replace(/Event$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")} in`
  }
}

/** Groups newest-first events into at most `limit` lines. `day` formats an ISO time as a calendar day. */
export function activity(events: Event[] | undefined, owner: string, day: (iso: string) => string, limit = 8): ActivityLine[] {
  // Same kind of thing, same repository, same day: one line, even when other events fall between.
  const runs = new Map<string, { first: Event; n: number; day: string }>()
  const sorted = [...(events ?? [])].filter((e) => e.repo?.name).sort((a, b) => b.created_at.localeCompare(a.created_at))
  for (const e of sorted) {
    const d = day(e.created_at)
    const key = [d, e.type, e.repo.name, e.action, e.ref].join("|")
    const run = runs.get(key)
    if (run) run.n++
    else runs.set(key, { first: e, n: 1, day: d })
  }
  const prefix = `${owner.toLowerCase()}/`
  return [...runs.values()].slice(0, limit).map(({ first: e, n, day }) => ({
    key: e.id,
    text: phrase(e, n),
    repo: e.repo.name,
    short: e.repo.name.toLowerCase().startsWith(prefix) ? e.repo.name.slice(prefix.length) : e.repo.name,
    url: `https://github.com/${e.repo.name}`,
    day,
    at: e.created_at,
  }))
}
