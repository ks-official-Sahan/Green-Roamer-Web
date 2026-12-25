import type { Metadata } from "next"
import { getCatalogue } from "@/lib/youtube"
import { PageTitle } from "@/components/site/section"
import { FilmSearch } from "@/components/site/film-search"

export const revalidate = 21600

export const metadata: Metadata = {
  title: "Search",
  description: "Search every Green Roamer film and Short by place or title, in English or Sinhala.",
  alternates: { canonical: "/explore" },
}

export default async function SearchPage() {
  const { films, shorts } = await getCatalogue()
  return (
    <>
      <PageTitle title="Search" />
      <FilmSearch films={[...films, ...shorts]} />
    </>
  )
}
