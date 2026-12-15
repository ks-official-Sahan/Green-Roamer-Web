import type { Metadata } from "next"
import SiteLayout from "./(site)/layout"
import { Returned } from "@/components/site/returned"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <SiteLayout>
      <Returned code="404" title="No such address in the album" body="The page moved or never existed. The films are all still here." />
    </SiteLayout>
  )
}
