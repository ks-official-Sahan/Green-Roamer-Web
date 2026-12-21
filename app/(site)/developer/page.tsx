import type { Metadata } from "next"
import { SITE_URL, SITE_NAME } from "@/lib/site"
import { getGitHub } from "@/lib/github"
import DevClient from "./client"

// Refresh the server-rendered GitHub data hourly (lib/github.ts caches the API calls).
export const revalidate = 3600

const TITLE = "Sahan Sachintha – Full-Stack Software Engineer"
const DESCRIPTION =
  "Sahan Sachintha, the full-stack software engineer at Datalake Creative who built the Green Roamer site. Web and mobile products with Next.js, React Native (Expo) and TypeScript. Selected work, GitHub activity and contact."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/developer` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/developer`,
    siteName: SITE_NAME,
    images: [{ url: "/developer/og", width: 1200, height: 630, alt: TITLE }],
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    images: ["/developer/og"],
  },
  robots: { index: true, follow: true },
}

// Escape "<" so JSON-LD text can never close the script tag.
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")

export default async function DeveloperPage() {
  const gh = await getGitHub()
  const base = SITE_URL
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    // One identity across every site Sahan built, so search engines and assistants merge them.
    "@id": "https://sahansachintha.com/#person",
    name: "Sahan Sachintha",
    jobTitle: "Full-Stack Software Engineer",
    description: DESCRIPTION,
    url: "https://sahansachintha.vercel.app",
    image: "https://sahansachintha.vercel.app/me/sahan-card.jpg",
    knowsAbout: [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "React Native",
      "Flutter",
      "PostgreSQL",
      "Prisma",
      "Docker",
      "Web performance",
      "Technical SEO",
    ],
    sameAs: [
      "https://github.com/ks-official-sahan",
      "https://www.linkedin.com/in/sahan-sachintha",
      "https://x.com/SahanSubasingha",
      "https://sahansachintha.com",
      "https://www.sahansachintha.com",
      "https://sahansac.vercel.app",
      "https://sahansachintha.vercel.app",
    ],
  }
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${base}/developer#profile`,
    url: `${base}/developer`,
    name: TITLE,
    mainEntity: { "@id": "https://sahansachintha.com/#person" },
    primaryImageOfPage: `${base}/developer/og`,
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: "Developer", item: `${base}/developer` },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([person, profile, breadcrumb]) }}
      />
      <DevClient initial={gh} />
    </>
  )
}
