import { test } from "node:test"
import assert from "node:assert/strict"
import { activity } from "./github-activity.ts"

const day = (iso: string) => iso.slice(0, 10)
const ev = (id: string, type: string, repo: string, at: string, extra: Record<string, string> = {}) => ({
  id,
  type,
  repo: { name: repo, url: "" },
  created_at: at,
  ...extra,
})

test("collapses a same-day run in one repository into one counted line", () => {
  const lines = activity(
    [
      ev("1", "IssueCommentEvent", "Me/wise-biz", "2026-12-15T10:00:00Z"),
      ev("2", "IssueCommentEvent", "Me/wise-biz", "2026-12-15T09:00:00Z"),
      ev("3", "IssueCommentEvent", "Me/wise-biz", "2026-12-15T08:00:00Z"),
      ev("4", "PushEvent", "Me/wise-biz", "2026-12-15T07:00:00Z"),
      ev("5", "PushEvent", "Me/wise-biz", "2026-12-14T07:00:00Z"),
    ],
    "me",
    day,
  )
  assert.deepEqual(
    lines.map((l) => [l.text, l.short, l.day]),
    [
      ["Left 3 comments in", "wise-biz", "2026-12-15"],
      ["Pushed to", "wise-biz", "2026-12-15"],
      ["Pushed to", "wise-biz", "2026-12-14"],
    ],
  )
})

test("reads actions and ref types, keeps other owners, and names unknown types", () => {
  const lines = activity(
    [
      ev("1", "IssuesEvent", "Me/a", "2026-12-15T10:00:00Z", { action: "opened" }),
      ev("2", "IssuesEvent", "Me/a", "2026-12-15T09:00:00Z", { action: "opened" }),
      ev("3", "CreateEvent", "Me/b", "2026-12-15T08:00:00Z", { ref: "repository" }),
      ev("4", "CreateEvent", "Me/b", "2026-12-15T07:00:00Z", { ref: "branch" }),
      ev("5", "WatchEvent", "Other/c", "2026-12-15T06:00:00Z"),
      ev("6", "GollumEvent", "Me/d", "2026-12-15T05:00:00Z"),
    ],
    "Me",
    day,
  )
  assert.deepEqual(
    lines.map((l) => `${l.text} ${l.short}`),
    ["Opened 2 issues in a", "Created b", "Created a branch in b", "Starred Other/c", "Gollum in d"],
  )
})

test("merges a same-day kind even when other events fall between, newest first", () => {
  const lines = activity(
    [
      ev("1", "IssuesEvent", "Me/a", "2026-12-15T09:00:00Z", { action: "closed" }),
      ev("2", "IssueCommentEvent", "Me/a", "2026-12-15T10:00:00Z"),
      ev("3", "IssuesEvent", "Me/a", "2026-12-15T08:00:00Z", { action: "closed" }),
      ev("4", "PushEvent", "Me/me", "2026-12-14T08:00:00Z"),
      ev("5", "IssueCommentEvent", "Me/a", "2026-12-15T07:00:00Z"),
    ],
    "me",
    day,
  )
  assert.deepEqual(
    lines.map((l) => `${l.text} ${l.short} ${l.day}`),
    ["Left 2 comments in a 2026-12-15", "Closed 2 issues in a 2026-12-15", "Pushed to me 2026-12-14"],
  )
  assert.equal(activity([ev("1", "IssuesEvent", "Me/a", "2026-12-15T09:00:00Z", { action: "opened" })], "me", day)[0].text, "Opened an issue in")
})

test("caps lines after grouping and survives missing events", () => {
  assert.deepEqual(activity(undefined, "me", day), [])
  const many = Array.from({ length: 20 }, (_, i) => ev(String(i), "PushEvent", `Me/r${i}`, "2026-12-15T00:00:00Z"))
  assert.equal(activity(many, "me", day, 8).length, 8)
})
