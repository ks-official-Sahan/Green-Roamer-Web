import type { Metadata } from "next"
import { getCatalogue } from "@/lib/youtube"
import { PageTitle } from "@/components/site/section"
import { FilmAlbum } from "@/components/site/film-album"

export const revalidate = 21600

export const metadata: Metadata = {
  title: "Films",
  description: "Every Green Roamer walking film, newest first: Sri Lanka, Italy and Switzerland, narrated in Sinhala.",
  alternates: { canonical: "/videos" },
}

export default async function VideosPage() {
  const { films } = await getCatalogue()
  return (
    <>
      <PageTitle title="Films" lead={`${films.length} walks, newest first.`} />
      <FilmAlbum films={films} />
    </>
  )
}
