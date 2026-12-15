"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Menu, Search, X } from "lucide-react"
import { SUBSCRIBE_URL } from "@/lib/links"
import { cn } from "@/lib/utils"
import { HELP_NAV, MAIN_NAV, PAGE_TITLES, SOCIAL } from "./nav"
import { ThemeSwitch } from "./theme-switch"
import { YouTubeMark } from "./icons"

function isActive(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`)
}

export function SiteHeader() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setMounted(true), [])

  const close = useCallback(() => setOpen(false), [])

  // Push, don't cover: the page shell shrinks about the viewport centre and slides aside (CSS keys off html[data-menu]).
  useEffect(() => {
    const html = document.documentElement
    const shell = document.querySelector<HTMLElement>(".site-shell")
    if (open) {
      if (shell) {
        // Shrink about the viewport centre and clip to what was on screen: the card shows the same
        // view, with even margins top and bottom.
        const y = window.scrollY
        shell.style.transformOrigin = `50% ${y + window.innerHeight / 2}px`
        shell.style.clipPath = `inset(${y}px 0 ${shell.offsetHeight - y - window.innerHeight}px round 32px)`
      }
      html.dataset.menu = "open"
      shell?.setAttribute("inert", "")
      menuRef.current?.querySelector<HTMLElement>("a, button")?.focus()
    } else if (html.dataset.menu) {
      delete html.dataset.menu
      shell?.removeAttribute("inert")
      // Keep the clip while the card grows back (300ms), then drop it.
      setTimeout(() => {
        if (shell && !html.dataset.menu) shell.style.clipPath = ""
      }, 320)
      buttonRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    const onResize = () => window.innerWidth >= 768 && close()
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
    }
  }, [open, close])

  // Close on navigation (links also close on click, for taps on the current page).
  useEffect(close, [path, close])

  const pageTitle = PAGE_TITLES[path]

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link href="/" className="group mr-2 flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2" aria-label="Green Roamer, home">
            <span className="perforated block size-10 transition-transform duration-300 ease-spring [--perf-g:8px] [--perf-r:2.5px] group-hover:-rotate-6">
              {/* eslint-disable-next-line @next/next/no-img-element -- 80px logo, already sized */}
              <img src="/brand/green-roamer.jpg" alt="" width={80} height={80} className="size-full object-cover" />
            </span>
            <span className="relative hidden h-6 overflow-hidden text-[17px] font-bold sm:block" style={{ fontVariationSettings: '"wdth" 85' }}>
              <span className={cn("block transition-transform duration-300 ease-out", pageTitle && "header-swap")}>Green Roamer</span>
              {pageTitle && (
                <span aria-hidden="true" className="header-title absolute inset-x-0 top-0 block whitespace-nowrap">
                  {pageTitle}
                </span>
              )}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center gap-1 md:flex">
            {MAIN_NAV.map((l) => (
              <Link key={l.href} href={l.href} className="nav-link" aria-current={isActive(path, l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/explore"
              aria-label="Search films"
              aria-current={path === "/explore" ? "page" : undefined}
              className="press grid size-11 place-items-center rounded-full transition-transform duration-300 ease-spring hover:bg-foreground/5 aria-[current=page]:bg-foreground/10"
            >
              <Search className="size-[21px]" aria-hidden="true" />
            </Link>
            <ThemeSwitch className="hidden md:grid" />
            <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" className="pill pill-primary pill-sm press ml-1">
              <YouTubeMark />
              Subscribe
            </a>
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label="Open menu"
              className="press grid size-11 place-items-center rounded-full transition-transform duration-300 ease-spring hover:bg-foreground/5 md:hidden"
            >
              <Menu className="size-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {mounted &&
        createPortal(
          <>
            <div
              ref={menuRef}
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              inert={!open}
              className="site-menu fixed inset-y-0 right-0 z-0 flex w-[min(68vw,22rem)] min-w-60 flex-col gap-8 overflow-y-auto px-6 pb-10 pt-6 md:hidden"
            >
              <div className="flex items-center justify-between">
                <ThemeSwitch className="-ml-3" />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close menu"
                  className="press grid size-11 place-items-center rounded-full transition-transform duration-300 ease-spring hover:bg-foreground/5"
                >
                  <X className="size-6" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Menu" className="flex flex-col">
                {MAIN_NAV.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={close}
                    aria-current={isActive(path, l.href) ? "page" : undefined}
                    className="display py-2 text-[28px] aria-[current=page]:text-primary"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <nav aria-label="Help" className="flex flex-col border-t border-foreground/10 pt-4">
                {HELP_NAV.map((l) => (
                  <Link key={l.href} href={l.href} onClick={close} className="py-2.5 text-[17px] text-muted-foreground hover:text-foreground">
                    {l.label}
                  </Link>
                ))}
              </nav>
              <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
                {SOCIAL.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline decoration-foreground/30 hover:decoration-foreground">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {open && (
              <button
                type="button"
                aria-label="Close menu"
                tabIndex={-1}
                onClick={close}
                className="fixed inset-y-0 left-0 right-[min(68vw,22rem)] z-50 cursor-default md:hidden"
              />
            )}
          </>,
          document.body,
        )}
    </>
  )
}
