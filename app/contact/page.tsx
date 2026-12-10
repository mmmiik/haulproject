import type { Metadata } from "next"
import TextPage from "@/components/TextPage"
import { CONTACT_PAGE } from "@/lib/pages"

export const metadata: Metadata = {
  title: `${CONTACT_PAGE.title} — Haul`,
  description: CONTACT_PAGE.description,
  alternates: { canonical: CONTACT_PAGE.path },
}

export default function Page() {
  return <TextPage page={CONTACT_PAGE} />
}
