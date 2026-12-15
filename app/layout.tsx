import type React from "react"
import type { Metadata, Viewport } from "next"
import { Noto_Serif, Noto_Serif_Sinhala } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { SITE_URL, SITE_NAME } from "@/lib/site"

// One superfamily for the whole album: Noto Serif sets Latin, Noto Serif Sinhala sets Sinhala.
// Both carry a width axis, used for the condensed stamp legends.
const latin = Noto_Serif({ subsets: ["latin"], axes: ["wdth"], variable: "--font-latin", display: "swap" })
const sinhala = Noto_Serif_Sinhala({ subsets: ["sinhala"], axes: ["wdth"], variable: "--font-sinhala", display: "swap" })

const DESCRIPTION =
  "Green Roamer is a walking and travel channel from Sri Lanka: long walks, hikes and trains across Sri Lanka, Italy and Switzerland, filmed and narrated in Sinhala."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Green Roamer · Walking films from Sri Lanka and Europe",
    template: "%s | Green Roamer",
  },
  description: DESCRIPTION,
  keywords: "Green Roamer, travel, hiking, walking tour, Sri Lanka, Italy, Switzerland, Sinhala travel vlog, YouTube",
  authors: [{ name: "Green Roamer" }],
  openGraph: {
    title: "Green Roamer · Walking films from Sri Lanka and Europe",
    description: DESCRIPTION,
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
    images: [{ url: "/brand/green-roamer.jpg", width: 512, height: 512, alt: "Green Roamer logo" }],
  },
  twitter: {
    card: "summary",
    title: "Green Roamer",
    description: DESCRIPTION,
  },
  robots: "index, follow",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e6" },
    { media: "(prefers-color-scheme: dark)", color: "#131512" },
  ],
}

// Organization and WebSite share one @graph so both @id values resolve to the same nodes.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/green-roamer.jpg`,
      description: DESCRIPTION,
      email: "support@greenroamer.com",
      sameAs: [
        "https://www.youtube.com/@GreenRoamer",
        "https://www.facebook.com/profile.php?id=61557006305300",
        "https://www.tiktok.com/@greenroamer",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: DESCRIPTION,
      inLanguage: ["en", "si"],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

// Escape "<" so JSON-LD text can never close the script tag.
const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c")

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${latin.variable} ${sinhala.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString }} />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="bottom-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
