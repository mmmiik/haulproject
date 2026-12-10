// Datos de identidad del sitio: una sola fuente para metadatos, sitemap, robots y JSON-LD.

// URL pública (Vercel). Defínela en las variables de entorno del proyecto en Vercel:
//   NEXT_PUBLIC_SITE_URL=https://tu-dominio.vercel.app
// En Vercel, si no está definida, se usa la URL de producción que da la plataforma.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")

export const SITE_NAME = "Haul"
export const TAGLINE = "For people in search of variety."
export const TITLE = `${SITE_NAME} — ${TAGLINE}`
export const DESCRIPTION =
  "Haul es una edición semanal con diez objetos elegidos para gente que busca variedad. Suscríbete y recibe cada edición."
