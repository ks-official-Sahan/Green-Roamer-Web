import type { Metadata } from "next"
import { PageTitle } from "@/components/site/section"
import { WhatsAppForm } from "@/components/site/whatsapp-form"
import { SOCIAL } from "@/components/site/nav"

export const metadata: Metadata = {
  title: "Contact",
  description: "Message Green Roamer on WhatsApp about collaborations, places to walk, or anything else.",
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <>
      <PageTitle title="Contact" lead="Collaborations, a place we should walk, or just hello. Your message opens in WhatsApp." />
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[24px] bg-card p-6 shadow-[0_1px_2px_hsl(var(--shadow-color)/0.08),0_8px_24px_-12px_hsl(var(--shadow-color)/0.2)] sm:p-8 dark:shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.1)]">
          <WhatsAppForm
            heading="Hello Green Roamer (from the website)"
            fields={[
              { name: "name", label: "Your name", required: true, autoComplete: "name" },
              { name: "topic", label: "About", type: "select", options: ["Just saying hello", "Collaboration", "A place to walk", "Something else"] },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
          />
        </div>
        <aside className="space-y-6 text-[17px]">
          <div>
            <h2 className="legend text-[13px] text-muted-foreground">Email</h2>
            <a href="mailto:hello@greenroamer.com" className="mt-1 inline-block py-1 font-semibold hover:text-primary">
              hello@greenroamer.com
            </a>
          </div>
          <div>
            <h2 className="legend text-[13px] text-muted-foreground">Elsewhere</h2>
            <ul className="mt-1">
              {SOCIAL.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 hover:text-primary">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  )
}
