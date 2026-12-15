import { Returned } from "@/components/site/returned"
export const metadata = { title: "Briefly unavailable", robots: { index: false } }
export default function ServiceUnavailable() {
  return <Returned code="503" title="Back in a moment" body="The site is being updated. Every film is still on YouTube in the meantime." />
}
