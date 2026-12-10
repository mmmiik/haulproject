import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

// Acceso libre para buscadores y agentes de IA.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
