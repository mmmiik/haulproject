import type { Metadata } from "next"
import TextPage from "@/components/TextPage"
import { PRIVACY_PAGE } from "@/lib/pages"

export const metadata: Metadata = {
  title: `${PRIVACY_PAGE.title} — Haul`,
  description: PRIVACY_PAGE.description,
  alternates: { canonical: PRIVACY_PAGE.path },
}

export default function Page() {
  return <TextPage page={PRIVACY_PAGE} />
}
