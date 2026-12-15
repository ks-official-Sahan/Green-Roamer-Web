import type { Catalogue } from "@/lib/youtube"
import { RollingNumber } from "./rolling-number"
import { RefreshFigures } from "./refresh-figures"

const AS_OF = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo" })

/** The album ledger: real channel figures, ruled like a stockbook's index page. */
export function Ledger({ catalogue }: { catalogue: Catalogue }) {
  const { channel, films } = catalogue
  const countries = new Set(films.map((f) => f.legend.country).filter((c) => c !== "xx")).size
  const rows = [
    channel.subscribers !== null && { label: "Subscribers", value: channel.subscribers },
    { label: "Views on YouTube", value: channel.views },
    { label: "Videos published", value: channel.videos },
    { label: "Countries walked", value: countries },
  ].filter(Boolean) as Array<{ label: string; value: number }>

  const asOf = new Date(channel.asOf)
  const note =
    channel.source === "live"
      ? "Live from YouTube, refreshed every hour."
      : `As counted on ${AS_OF.format(asOf)}.`

  return (
    <div>
      <dl className="divide-y divide-foreground/10 border-y border-foreground/15">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline gap-4 py-4">
            <dt className="text-[17px] text-muted-foreground">{r.label}</dt>
            <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-0.3em] border-b border-dotted border-foreground/25" />
            <dd className="display text-3xl sm:text-4xl">
              <RollingNumber value={r.value} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">{note}</p>
        {channel.source === "live" && <RefreshFigures />}
      </div>
    </div>
  )
}
