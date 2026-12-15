// The site's navigation, shared by the header, the mobile menu and the footer.
export const MAIN_NAV = [
  { href: "/videos", label: "Films", title: "All films" },
  { href: "/shorts", label: "Shorts", title: "Shorts" },
  { href: "/destinations", label: "Places", title: "Places" },
  { href: "/about", label: "About", title: "About the channel" },
] as const

export const HELP_NAV = [
  { href: "/explore", label: "Search films" },
  { href: "/support", label: "Help & questions" },
  { href: "/feedback", label: "Send feedback" },
  { href: "/contact", label: "Contact" },
  { href: "/donate", label: "Support the channel" },
] as const

export const SOCIAL = [
  { href: "https://www.youtube.com/@GreenRoamer", label: "YouTube" },
  { href: "https://www.tiktok.com/@greenroamer", label: "TikTok" },
  { href: "https://www.facebook.com/profile.php?id=61557006305300", label: "Facebook" },
] as const

// Small title that takes over in the top bar once a page's large title scrolls away.
export const PAGE_TITLES: Record<string, string> = {
  "/videos": "Films",
  "/shorts": "Shorts",
  "/destinations": "Places",
  "/about": "About",
  "/explore": "Search",
  "/support": "Help",
  "/feedback": "Feedback",
  "/contact": "Contact",
  "/donate": "Support the channel",
}
