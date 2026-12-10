import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Página no encontrada — Haul",
}

// 404 propia (Next responde con estado 404 y noindex): explica el error y ofrece
// volver a la portada.
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col justify-end gap-6 px-[calc(100vw/12)] pb-[12svh] text-(--haul-ink)">
      <p className="text-[clamp(96px,22vw,320px)] leading-[0.8] font-[450] tracking-[-0.05em]">404</p>
      <h1 className="max-w-[24ch] text-[clamp(22px,2.6vw,40px)] leading-tight font-[450] tracking-[-0.02em]">
        Esta página no existe o ya no está disponible.
      </h1>
      <p>
        <Link
          href="/"
          className="inline-block border-b-[1.5px] border-current pb-1 text-[15px] font-semibold"
        >
          Volver a Haul →
        </Link>
      </p>
    </main>
  )
}
