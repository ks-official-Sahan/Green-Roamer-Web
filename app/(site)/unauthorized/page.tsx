import { Returned } from "@/components/site/returned"
export const metadata = { title: "Not signed in", robots: { index: false } }
export default function Unauthorized() {
  return <Returned code="401" title="This page is for the site's editors" body="It needs a sign-in. Everything public is in the album." />
}
