// Identidad y textos del sitio en un solo lugar: metadatos, JSON-LD, sitemap, robots,
// la versión Markdown para agentes (proxy.ts) y el texto "Sobre Haul" de la home.

// URL pública. En Vercel se toma sola la de producción; NEXT_PUBLIC_SITE_URL manda
// si se define (p. ej. con un dominio propio).
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")

export const SITE_NAME = "Haul"
export const TAGLINE = "For people in search of variety."
export const DESCRIPTION =
  "Haul es una edición semanal con una selección de diez objetos. Descubre la edición de esta semana."
// Términos de producto (JSON-LD keywords/knowsAbout y meta keywords).
export const KEYWORDS = [
  "Haul",
  "edición semanal de objetos",
  "diez objetos cada semana",
  "selección de objetos",
  "curaduría de objetos",
]

// Texto "Sobre Haul": va en el HTML (oculto a la vista, legible por lectores de
// pantalla y agentes) y en la versión Markdown de la home.
export const ABOUT = {
  title: "Sobre Haul",
  paragraphs: [
    "Haul es una edición semanal con una selección de diez objetos. Cada semana se publica una edición nueva con diez piezas de ámbitos distintos —diseño, cocina, tecnología, papelería o viaje—, elegidas una a una para gente que busca variedad.",
    "La portada presenta la edición en curso: una intro reúne los diez objetos en una rejilla de diez celdas que se pliega hasta formar el logo de Haul, dos cuadrados iguales superpuestos con un cruce rojo.",
    "Las ediciones anteriores se conservan en un archivo para volver a ellas cuando se quiera. Esta es la primera versión pública del proyecto: la Edición Nº 1.",
  ],
}

// Home en Markdown (respuesta a Accept: text/markdown en "/").
export function homeMarkdown() {
  return `# ${SITE_NAME} — ${TAGLINE}

${DESCRIPTION}

## ${ABOUT.title}

${ABOUT.paragraphs.join("\n\n")}

## Enlaces

- Web: ${SITE_URL}/
- Mapa del sitio: ${SITE_URL}/sitemap.xml
- Resumen para agentes: ${SITE_URL}/llms.txt
`
}

// 404 en Markdown (respuesta a Accept: text/markdown en una ruta que no existe).
export function notFoundMarkdown(path: string) {
  return `# 404 — Página no encontrada

La ruta \`${path}\` no existe en ${SITE_NAME}.

- Portada: ${SITE_URL}/
- Mapa del sitio: ${SITE_URL}/sitemap.xml
- Resumen para agentes: ${SITE_URL}/llms.txt
`
}
