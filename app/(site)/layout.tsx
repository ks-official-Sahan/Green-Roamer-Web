import type React from "react"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { OfflineNote } from "@/components/site/offline-note"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="site-shell flex flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
      <OfflineNote />
    </>
  )
}
