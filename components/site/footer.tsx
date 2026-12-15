import Link from "next/link"
import { SUBSCRIBE_URL } from "@/lib/links"
import { HELP_NAV, MAIN_NAV, SOCIAL } from "./nav"
import { YouTubeMark } from "./icons"
import { Hills } from "./hills"

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-foreground/10 bg-surface">
      <Hills seed={4.7} paper="surface" fade={[24, 56]} head={0.45} className="block h-28 w-full sm:h-36" />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-3" aria-label="Green Roamer, home">
            <span className="perforated block size-12 [--perf-g:9px] [--perf-r:2.5px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- small logo */}
              <img src="/brand/green-roamer.jpg" alt="" width={96} height={96} className="size-full object-cover" loading="lazy" />
            </span>
            <span className="text-xl font-bold" style={{ fontVariationSettings: '"wdth" 85' }}>
              Green Roamer
            </span>
          </Link>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Walking films from Sri Lanka, Italy and Switzerland, narrated in Sinhala. A new stamp for the album every time we walk.
          </p>
          <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="pill pill-quiet pill-sm press mt-6">
            <YouTubeMark />
            Subscribe on YouTube
          </a>
        </div>

        <FooterList title="Watch" links={[...MAIN_NAV.map(({ href, label }) => ({ href, label })), { href: "/explore", label: "Search" }]} />
        <FooterList title="Channel" links={HELP_NAV.filter((l) => l.href !== "/explore")} />
        <FooterList title="Elsewhere" links={SOCIAL} external />
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-foreground/10 px-4 py-6 text-[13px] text-muted-foreground sm:px-6">
        <p>© {new Date().getFullYear()} Green Roamer</p>
        <Link href="/developer" className="hover:text-foreground">
          Site by Sahan Sachintha
        </Link>
      </div>
    </footer>
  )
}

function FooterList({ title, links, external }: { title: string; links: ReadonlyArray<{ href: string; label: string }>; external?: boolean }) {
  return (
    <nav aria-label={title}>
      <h2 className="legend text-[13px] text-muted-foreground">{title}</h2>
      <ul className="mt-3 space-y-1">
        {links.map((l) => (
          <li key={l.href}>
            {external ? (
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 text-[15px] hover:text-primary">
                {l.label}
              </a>
            ) : (
              <Link href={l.href} className="inline-block py-2.5 text-[15px] hover:text-primary">
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
