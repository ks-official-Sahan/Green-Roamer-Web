import type { Metadata } from "next"
import { getCatalogue } from "@/lib/youtube"
import { PageTitle } from "@/components/site/section"
import { FilmAlbum } from "@/components/site/film-album"

export const revalidate = 21600

export const metadata: Metadata = {
  title: "Shorts",
  description: "Green Roamer Shorts: a minute or less from the walks in Sri Lanka and Europe.",
  alternates: { canonical: "/shorts" },
}

export default async function ShortsPage() {
  const { shorts } = await getCatalogue()
  return (
    <>
      <PageTitle title="Shorts" lead="A minute or less from the walks." />
      <FilmAlbum films={shorts} portrait />
    </>
  )
}
