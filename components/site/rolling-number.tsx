import type { CSSProperties } from "react"
import { fullCount } from "@/lib/film"

const DIGITS = "0123456789".split("")

/** Each digit rolls to its value on first paint and again whenever the value changes. Pure CSS, no client JS. */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const text = fullCount(value)
  const chars = text.split("")
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden="true">
        {chars.map((c, i) => {
          // Keyed from the right so existing columns keep their identity when the number grows.
          const key = chars.length - i
          return /\d/.test(c) ? (
            <span key={key} className="roll-col" style={{ "--d": Number(c), "--p": i } as CSSProperties}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          ) : (
            <span key={key}>{c}</span>
          )
        })}
      </span>
    </span>
  )
}
