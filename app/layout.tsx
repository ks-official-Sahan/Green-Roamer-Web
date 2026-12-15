import type React from "react"
import type { Metadata } from "next"
import ClientLayout from "./client"
import "./globals.css"
import { SITE_URL, SITE_NAME } from "@/lib/site"

const DESCRIPTION =
  "Explore the breathtaking landscapes of Sri Lanka and Europe through hiking and travel adventures. Discover hidden gems, cultural heritage, and pristine nature."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Green Roamer - Unveiling Natural Beauty Through Travel",
    template: "%s | Green Roamer",
  },
  description: DESCRIPTION,
  keywords: "travel, hiking, Sri Lanka, Europe, nature, adventure, documentary, YouTube channel",
  authors: [{ name: "Green Roamer" }],
  openGraph: {
    title: "Green Roamer - Travel & Adventure",
    description: "Unveiling the Natural Beauty of Europe and Sri Lanka through Hiking and traveling",
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: "Green Roamer",
    description: "Explore breathtaking landscapes through travel adventures",
  },
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  generator: "v0.dev",
}

// Organization and WebSite share one @graph so both @id values resolve to the same nodes.
// Data is from repo copy and public channel links in app/page.tsx.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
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
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

// Escape "<" so JSON-LD text can never close the script tag.
const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c")

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClientLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString }} />
      {children}
    </ClientLayout>
  )
}
