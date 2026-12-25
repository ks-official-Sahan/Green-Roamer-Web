import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { CSSProperties } from "react"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { getCatalogue, type Film } from "@/lib/youtube"
import { SUBSCRIBE_URL } from "@/lib/links"
import { SITE_URL, SITE_NAME } from "@/lib/site"
import { denomination, embedUrl, fullCount, hasSinhala, isoDuration, postmark, splitTitle, summary } from "@/lib/film"
import { LegendLine, Stamp, Strip, watchUrl } from "@/components/site/stamp"
import { YouTubeMark } from "@/components/site/icons"
import { COUNTRY_ORDER } from "@/components/site/countries"

export const revalidate = 21600

type Props = { params: Promise<{ id: string }> }

async function find(id: string) {
  const catalogue = await getCatalogue()
  const film = [...catalogue.films, ...catalogue.shorts].find((f) => f.id === id)
  return film ? { film, catalogue, description: catalogue.descriptions[id] ?? "" } : null
}

export async function generateStaticParams() {
  const { films, shorts } = await getCatalogue()
  return [...films, ...shorts].map((f) => ({ id: f.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find((await params).id)
  if (!found) return {}
  const { film, description } = found
  const { primary } = splitTitle(film.title)
  const lead = summary(description, `${film.short ? "A Short" : "A walking film"} from ${SITE_NAME}.`)
  return {
    title: primary,
    description: lead,
    alternates: { canonical: `/watch/${film.id}` },
    openGraph: {
      type: "video.other",
      title: primary,
      description: lead,
      url: `/watch/${film.id}`,
      images: [{ url: film.thumbLarge, alt: primary }],
      videos: [{ url: embedUrl(film.id) }],
    },
    twitter: { card: "summary_large_image", title: primary, description: lead, images: [film.thumbLarge] },
  }
}

// Plain text with its links made clickable; YouTube descriptions carry gear and map links.
function Notes({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow ugc" className="break-all text-primary underline underline-offset-2">
        {part}
      </a>
    ) : (
      part
    ),
  )
}

function upNext(film: Film, list: Film[]): Film[] {
  const others = list.filter((f) => f.id !== film.id)
  const after = others.filter((f) => f.publishedAt < film.publishedAt)
  const near = [...after, ...others.filter((f) => f.publishedAt >= film.publishedAt)]
  return [...near.filter((f) => f.legend.country === film.legend.country), ...near.filter((f) => f.legend.country !== film.legend.country)].slice(0, 10)
}

export default async function WatchPage({ params }: Props) {
  const found = await find((await params).id)
  if (!found) notFound()
  const { film, catalogue, description } = found
  const { primary, secondary } = splitTitle(film.title)
  const [first, ...more] = description.trim().split(/\n\s*\n/)
  const next = upNext(film, film.short ? catalogue.shorts : catalogue.films)
  const country = COUNTRY_ORDER.find((c) => c.code === film.legend.country)?.name
  const back = film.short ? { href: "/shorts", label: "All Shorts" } : { href: "/videos", label: "All films" }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: film.title,
    description: summary(description, film.title, 2000),
    thumbnailUrl: [film.thumbLarge, film.thumb],
    uploadDate: film.publishedAt,
    duration: isoDuration(film.seconds),
    embedUrl: embedUrl(film.id),
    url: `${SITE_URL}/watch/${film.id}`,
    inLanguage: hasSinhala(film.title) ? "si" : undefined,
    interactionStatistic: { "@type": "InteractionCounter", interactionType: { "@type": "WatchAction" }, userInteractionCount: film.views },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-8" style={{ "--ink": `var(--ink-${film.legend.country})` } as CSSProperties}>
        <Link href={back.href} className="press -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[15px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-[18px]" aria-hidden="true" />
          {back.label}
        </Link>

        <div className={film.short ? "mx-auto mt-3 w-full max-w-[min(100%,calc(78svh*9/16))]" : "mt-3"}>
          <div className={`overflow-hidden rounded-[14px] bg-black shadow-[0_8px_24px_-12px_hsl(var(--shadow-color)/0.45)] ${film.short ? "aspect-[9/16]" : "aspect-video"}`}>
            <iframe
              src={`${embedUrl(film.id)}?rel=0&playsinline=1`}
              title={film.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="size-full border-0"
            />
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <LegendLine legend={film.legend} className="text-[15px] text-[hsl(var(--ink))] dark:text-foreground" />
          <h1 lang={hasSinhala(primary) ? "si" : undefined} className="mt-2 text-[28px] font-semibold leading-tight sm:text-[34px]">
            {primary}
          </h1>
          {secondary && <p className="mt-2 text-[17px] text-muted-foreground">{secondary}</p>}
          <p className="tabular mt-3 text-[15px] text-muted-foreground">
            {film.short ? "Short" : "Film"} · {denomination(film.seconds)} · posted {postmark(film.publishedAt).toLowerCase()}
            {film.views > 0 && ` · ${fullCount(film.views)} views`}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="pill pill-primary press">
              <YouTubeMark />
              Subscribe on YouTube
            </a>
            <a href={watchUrl(film)} target="_blank" rel="noopener noreferrer" className="pill pill-quiet press">
              Comment on YouTube
              <ArrowUpRight className="size-[18px]" aria-hidden="true" />
            </a>
          </div>

          {first && (
            <div className="mt-8 border-t border-foreground/15 pt-6 text-[17px] leading-relaxed">
              <p className="whitespace-pre-line [overflow-wrap:anywhere]">
                <Notes text={first} />
              </p>
              {more.length > 0 && (
                <details className="faq mt-4">
                  <summary className="press inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">More notes from the walk</summary>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
                    <Notes text={more.join("\n\n")} />
                  </p>
                </details>
              )}
            </div>
          )}
        </div>
      </article>

      {next.length > 0 && (
        <section aria-labelledby="up-next" className="pt-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="up-next" className="display text-[28px] sm:text-4xl">
              Up next
            </h2>
            {country && <p className="mt-2 text-[17px] text-muted-foreground">More from {country}, then the rest of the album.</p>}
          </div>
          <Strip label="Up next" className="mt-6">
            {next.map((f, i) => (
              <li key={f.id} className={film.short ? "w-[40vw] max-w-[200px] sm:w-[190px]" : "w-[78vw] max-w-[320px] sm:w-[300px]"} style={{ "--i": i } as CSSProperties}>
                <Stamp film={f} size={film.short ? "portrait" : "strip"} />
              </li>
            ))}
          </Strip>
        </section>
      )}
    </>
  )
}
