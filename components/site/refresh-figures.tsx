"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { refreshChannel } from "@/app/actions"
import { cn } from "@/lib/utils"

// Answers at once (the icon starts turning on press), then fetches fresh figures from YouTube.
export function RefreshFigures() {
  const router = useRouter()
  const [pending, start] = useTransition()

  const run = () =>
    start(async () => {
      const r = await refreshChannel()
      if (r.ok) {
        router.refresh()
        toast.success("Figures updated from YouTube")
      } else if (r.reason === "too-soon") {
        toast(`Updated a moment ago. Try again in ${r.retryInSeconds} s.`)
      } else {
        toast("Live figures are not switched on yet.")
      }
    })

  return (
    <button
      type="button"
      onClick={run}
      disabled={pending}
      aria-busy={pending}
      className="press inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-foreground shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.2)] transition-[transform,background-color] duration-300 ease-spring hover:bg-foreground/5 disabled:cursor-progress"
    >
      <RefreshCw className={cn("size-[18px]", pending && "animate-spin")} aria-hidden="true" />
      {pending ? "Checking YouTube…" : "Refresh figures"}
    </button>
  )
}
