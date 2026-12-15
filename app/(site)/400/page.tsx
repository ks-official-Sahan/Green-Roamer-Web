import { Returned } from "@/components/site/returned"
export const metadata = { title: "Bad request", robots: { index: false } }
export default function BadRequest() {
  return <Returned code="400" title="That address came out smudged" body="The link has something in it the site can't read. Check it, or start again from the album." />
}
