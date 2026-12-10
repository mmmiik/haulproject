import { NextResponse, type NextRequest } from "next/server"
import { homeMarkdown, notFoundMarkdown } from "@/lib/site"

// Negociación de contenido para agentes de IA (acceptmarkdown.com):
// - "/" con Accept: text/markdown → la home en Markdown (Content-Type: text/markdown).
// - Otra ruta con Accept: text/markdown → 404 en Markdown con enlaces útiles.
// - Navegadores (Accept: text/html) → el HTML de siempre, con Vary: Accept.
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

  if (pathname === "/") {
    if (wantsMarkdown) return new NextResponse(homeMarkdown(), { headers: MD_HEADERS })
    const res = NextResponse.next()
    res.headers.set("Vary", "Accept")
    return res
  }

  // Única página de la web: "/". Cualquier otra ruta pedida en Markdown es un 404.
  if (wantsMarkdown) {
    return new NextResponse(notFoundMarkdown(pathname), { status: 404, headers: MD_HEADERS })
  }
  return NextResponse.next()
}

export const config = {
  // Todo salvo recursos de Next y archivos con extensión.
  matcher: ["/((?!_next/|.*\\.).*)"],
}
