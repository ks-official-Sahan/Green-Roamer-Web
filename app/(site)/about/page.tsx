import type { Metadata } from "next"
import { getCatalogue } from "@/lib/youtube"
import { SUBSCRIBE_URL } from "@/lib/links"
import { PageTitle } from "@/components/site/section"
import { Ledger } from "@/components/site/ledger"
import { YouTubeMark } from "@/components/site/icons"

export const revalidate = 21600

export const metadata: Metadata = {
  title: "About",
  description: "Green Roamer walks Sri Lanka and Europe on foot and films it in Sinhala. What the channel is, and the real figures behind it.",
  alternates: { canonical: "/about" },
}

export default async function AboutPage() {
  const catalogue = await getCatalogue()
  return (
    <>
      <PageTitle title="About" lead="Travel isn't a destination. It's a perspective." />
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 md:grid-cols-[1.2fr_1fr]">
        <div className="max-w-[65ch] space-y-5 text-[17px] leading-relaxed">
          <p>
            Green Roamer is a walking channel. We follow paths on foot through the heritage and nature of Sri Lanka, and through the old towns,
            lakes and mountains of Italy and Switzerland, and we film the walk as it happens.
          </p>
          <p>
            The films are narrated in Sinhala, so people at home can walk the Alps with us, and people abroad can walk Ella, Galle and Kumana
            again. Many routes pass UNESCO World Heritage sites, and we tell the history along the way.
          </p>
          <p>
            We believe nature is not just scenery. It is a story, and the best way to read it is slowly, one step at a time.
          </p>
          <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="pill pill-primary press !mt-8">
            <YouTubeMark />
            Subscribe on YouTube
          </a>
        </div>
        <div>
          <h2 className="display mb-4 text-2xl">The channel in figures</h2>
          <Ledger catalogue={catalogue} />
        </div>
      </div>
    </>
  )
}
