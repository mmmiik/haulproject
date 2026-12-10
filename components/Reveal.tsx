"use client"

import { useEffect, useRef, type ReactNode } from "react"

// Marca su contenido con data-in cuando entra en pantalla (una sola vez).
// Las animaciones están en CSS y solo se aplican si hay JS y no se ha pedido
// reducir el movimiento: sin JS el contenido se ve tal cual.
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-in", "")
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
