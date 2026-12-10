import { NextResponse, type NextRequest } from "next/server"
import { TEXT_PAGES, pageMarkdown } from "@/lib/pages"
import { homeMarkdown, notFoundMarkdown } from "@/lib/site"

// Negociación de contenido para agentes de IA (acceptmarkdown.com):
// - "/" con Accept: text/markdown → la home en Markdown (Content-Type: text/markdown).
// - Otra ruta con Accept: text/markdown → 404 en Markdown con enlaces útiles.
// - Navegadores (Accept: text/html) → no pasan por el proxy (ver matcher).
// Las rutas con extensión (robots.txt, sitemap.xml, llms.txt, imágenes) y los
// recursos de Next no pasan por aquí (ver matcher).

const MD_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
}

// ¿Prefiere Markdown? Compara la calidad (q) de text/markdown con la de text/html.
function prefersMarkdown(accept: string) {
  let md = -1
  let html = -1
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().toLowerCase().split(";")
    const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1)
    if (type === "text/markdown") md = Math.max(md, q)
    if (type === "text/html") html = Math.max(html, q)
  }
  return md > 0 && md >= html
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const wantsMarkdown = prefersMarkdown(request.headers.get("accept") ?? "")

  if (pathname === "/" && wantsMarkdown) {
    return new NextResponse(homeMarkdown(), { headers: MD_HEADERS })
  }

  // Páginas de texto (/about, /contact, /privacy) también en Markdown.
  const page = TEXT_PAGES.find((p) => p.path === pathname.replace(/\/$/, ""))
  if (page && wantsMarkdown) {
    return new NextResponse(pageMarkdown(page), { headers: MD_HEADERS })
  }

  // Cualquier otra ruta pedida en Markdown es un 404.
  if (wantsMarkdown) {
    return new NextResponse(notFoundMarkdown(pathname), { status: 404, headers: MD_HEADERS })
  }
  return NextResponse.next()
}

export const config = {
  // Solo se ejecuta cuando la petición acepta Markdown (agentes). Los navegadores
  // no pasan por aquí: reciben el HTML estático directamente (más rápido).
  // Rutas: todo salvo recursos de Next y archivos con extensión.
  matcher: [
    {
      source: "/((?!_next/|.*\\.).*)",
      has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
    },
  ],
}
