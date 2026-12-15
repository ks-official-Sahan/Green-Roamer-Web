import type { Metadata } from "next"
import Link from "next/link"
import { SUBSCRIBE_URL, CHANNEL_URL } from "@/lib/links"
import { PageTitle } from "@/components/site/section"
import { YouTubeMark } from "@/components/site/icons"

export const metadata: Metadata = {
  title: "Support the channel",
  description: "Donations to Green Roamer are not open yet. Free ways to help the channel grow.",
  alternates: { canonical: "/donate" },
}

const WAYS = [
  { title: "Subscribe", body: "The single biggest help. It tells YouTube to show the walks to more people.", href: SUBSCRIBE_URL, cta: "Subscribe on YouTube" },
  { title: "Watch to the end", body: "Full watches matter more than clicks. Pick a long walk and let it play.", href: CHANNEL_URL, cta: "Open the channel" },
  { title: "Share a film", body: "Send one walk to someone who misses home, or who is planning a trip.", href: "/videos", cta: "Pick a film" },
  { title: "Tell us where to go", body: "Your suggestions decide the next route.", href: "/feedback", cta: "Suggest a place" },
]

export default function DonatePage() {
  return (
    <>
      <PageTitle
        title="Support the channel"
        lead="Donations are not open yet. When they are, this page will say so plainly. Until then, these help just as much and cost nothing."
      />
      <ol className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 sm:px-6">
        {WAYS.map((w, i) => {
          const external = w.href.startsWith("http")
          const cls = i === 0 ? "pill pill-primary press mt-6" : "pill pill-quiet pill-sm press mt-6"
          return (
            <li key={w.title} className="rounded-[24px] bg-card p-6 shadow-[0_1px_2px_hsl(var(--shadow-color)/0.08)] dark:shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.1)]">
              <h2 className="display text-2xl">{w.title}</h2>
              <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground">{w.body}</p>
              {external ? (
                <a href={w.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {i === 0 && <YouTubeMark />}
                  {w.cta}
                </a>
              ) : (
                <Link href={w.href} className={cls}>
                  {w.cta}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}
