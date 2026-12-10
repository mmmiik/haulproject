"use client"

import { useEffect } from "react"

// Scroll con deslizamiento ("como andar sobre hielo"), replicando el modo
// `duration` de Lenis que usa santalarch.com:
//   new Lenis({ duration: 1.8, wheelMultiplier: 0.65 })  (easing por defecto: easeOutExpo)
// Cada movimiento de rueda fija un destino y la página viaja hasta él en DURATION
// con easeOutExpo; si llega otro movimiento antes, se reinicia desde donde está.
// Por eso al dejar de girar la rueda sigue deslizando y frena muy poco a poco.
//
// - Solo rueda/trackpad. En táctil se deja el scroll nativo (ya tiene inercia).
// - Teclado, barra de scroll y enlaces siguen siendo nativos (accesibilidad).
// - Con "reducir movimiento" no se activa. Durante la intro no hace nada.
const DURATION = 1800 // ms
const WHEEL_MULTIPLIER = 0.65
const easeOutExpo = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t))

// Evento propio que se lanza justo después de mover la página, en el mismo
// fotograma: quien dibuje cosas según el scroll (la escena) lo escucha para ir
// sincronizado con la página, sin esperar al evento "scroll" del fotograma siguiente.
export const SCROLL_EVENT = "haul:scroll"

export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (matchMedia("(pointer: coarse)").matches) return

    let animated = window.scrollY // posición que pinta la animación
    let target = animated // destino
    let from = animated
    let start = 0
    let raf = 0

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight
    const locked = () =>
      document.getElementById("haul-intro")?.getAttribute("data-state") === "running"

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION)
      animated = from + (target - from) * easeOutExpo(p)
      window.scrollTo({ top: animated, behavior: "instant" })
      window.dispatchEvent(new Event(SCROLL_EVENT))
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        raf = 0
        animated = target
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || locked()) return // zoom / intro
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      if (!raf) animated = target = window.scrollY
      target = Math.min(maxScroll(), Math.max(0, target + e.deltaY * unit * WHEEL_MULTIPLIER))
      // Reinicia el viaje desde donde está ahora hacia el nuevo destino.
      from = animated
      start = performance.now()
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Si el scroll cambia por otra vía (teclado, barra, enlace), se sincroniza.
    const onScroll = () => {
      if (!raf) animated = target = window.scrollY
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return null
}
