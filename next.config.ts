import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // El CSS va dentro del HTML (<style>) en vez de en archivos aparte: el navegador
    // no tiene que esperar a descargarlo para pintar (PageSpeed: "solicitudes que
    // bloquean el renderizado"). Con Tailwind el CSS es pequeño, así que compensa.
    inlineCss: true,
  },
  // La home cambia según Accept (HTML para navegadores, Markdown para agentes; ver
  // proxy.ts): las cachés deben distinguirlas.
  async headers() {
    return [{ source: "/", headers: [{ key: "Vary", value: "Accept" }] }]
  },
}

export default nextConfig
