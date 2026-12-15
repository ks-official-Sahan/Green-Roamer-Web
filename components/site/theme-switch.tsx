"use client"

import { useId } from "react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

// Sun into moon. The icon is driven by the .dark class in CSS, so server and client render the same markup.
export function ThemeSwitch({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mask = `sm-${useId().replace(/:/g, "")}`
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "press grid size-11 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-300 ease-spring hover:bg-foreground/5",
        className,
      )}
      aria-label="Switch between light and dark"
    >
      <svg viewBox="0 0 24 24" className="sunmoon size-[22px]" aria-hidden="true">
        <mask id={mask}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="bite" cx="16" cy="8" r="6" fill="#000" />
        </mask>
        <g mask={`url(#${mask})`}>
          <circle className="disc" cx="12" cy="12" r="5" fill="currentColor" />
        </g>
        <g className="rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4" />
        </g>
      </svg>
    </button>
  )
}
