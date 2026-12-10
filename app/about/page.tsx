import type { Metadata } from "next"
import TextPage from "@/components/TextPage"
import { ABOUT_PAGE } from "@/lib/pages"

export const metadata: Metadata = {
  title: `${ABOUT_PAGE.title} — Haul`,
  description: ABOUT_PAGE.description,
  alternates: { canonical: ABOUT_PAGE.path },
}

export default function Page() {
  return <TextPage page={ABOUT_PAGE} />
}
