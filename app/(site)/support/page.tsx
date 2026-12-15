import type { Metadata } from "next"
import { Plus } from "lucide-react"
import { PageTitle } from "@/components/site/section"
import { WhatsAppForm } from "@/components/site/whatsapp-form"

export const metadata: Metadata = {
  title: "Help",
  description: "Answers to common questions about Green Roamer, and a direct line on WhatsApp.",
  alternates: { canonical: "/support" },
}

const FAQ = [
  { q: "Where can I watch the films?", a: "Every film and Short is on the Green Roamer YouTube channel. This site links straight to each one." },
  { q: "Can I suggest a place for a future walk?", a: "Yes, please. Send it on the feedback page or in the form below. Suggestions shape the next route." },
  { q: "A film won't play. What can I do?", a: "Films play on YouTube, so check your connection and try opening it in the YouTube app. If it still fails, tell us which film below." },
  { q: "How do I get the best quality?", a: "Pick the highest quality in the YouTube player's settings. A stable connection and a larger screen help." },
  { q: "Can I download films to watch offline?", a: "Not from this site. With YouTube Premium you can download them in the YouTube app." },
  { q: "Can I use clips from a film?", a: "Ask us first using the form below, with where and how you'd like to use it." },
]

export default function SupportPage() {
  return (
    <>
      <PageTitle title="Help" lead="Quick answers first. If yours isn't here, ask below and it opens in WhatsApp." />
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 md:grid-cols-[1.3fr_1fr]">
        <div className="border-t border-foreground/15">
          {FAQ.map((f) => (
            <details key={f.q} className="faq border-b border-foreground/15">
              <summary className="flex min-h-14 items-center justify-between gap-4 py-4 text-[17px] font-semibold">
                {f.q}
                <Plus className="faq-mark size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </summary>
              <p className="pb-5 pr-8 text-[17px] leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <div>
          <h2 className="display mb-6 text-2xl">Ask us</h2>
          <WhatsAppForm
            heading="Help request (Green Roamer website)"
            submit="Ask on WhatsApp"
            fields={[
              { name: "topic", label: "Topic", type: "select", options: ["A film", "This website", "Using a clip", "Something else"] },
              { name: "message", label: "Your question", type: "textarea", required: true },
              { name: "name", label: "Your name", autoComplete: "name" },
            ]}
          />
        </div>
      </div>
    </>
  )
}
