"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { LOGO_GEOMETRY, LOGO_UNITS } from "@/lib/logo"
import styles from "./navRule.module.css"

// Línea gruesa bajo "HAUL", de borde a borde. Al hacer scroll se queda pegada
// arriba (sticky) y, justo cuando llega, se abre desde el centro una línea
// finísima por debajo. El hueco entre las dos es la navbar.
//
// Contenido de relleno. Cada elemento empieza en una columna de la rejilla de 12
// (col: 0–12). Están elegidas para no caer sobre la franja del rectángulo oscuro
// del Hero (≈ 15–26 % del ancho), donde el texto en tinta no se vería; como todo
// se escala con el ancho, el reparto vale para cualquier pantalla.
// Todos los enlaces llevan a secciones reales de la página.
const SECTIONS: { label: string; href: string; col: number; count?: string }[] = [
  { label: "Manifiesto", href: "#manifiesto", col: 4 },
  { label: "Qué es Haul", href: "#que-es", col: 5 },
  { label: "Contacto", href: "#contacto", col: 6 },
]
const EDITION = { label: "Edición Nº 1", col: 9 }
const CTA = { label: "Suscríbete", href: "#suscribete" } // alineado a la columna 11 (derecha)

// Logo en línea (sin petición extra): misma geometría que lib/img/logo/mark-color.svg.
function Mark() {
  const { ink, paper, cross } = LOGO_GEOMETRY
  return (
    <svg viewBox={`0 0 ${LOGO_UNITS} ${LOGO_UNITS}`} className={styles.mark} aria-hidden="true">
      <rect x={paper.x} y={paper.y} width={paper.w} height={paper.h} fill="var(--haul-paper)" />
      <rect x={ink.x} y={ink.y} width={ink.w} height={ink.h} fill="var(--haul-ink)" />
      <rect x={cross.x} y={cross.y} width={cross.w} height={cross.h} fill="var(--haul-red)" />
    </svg>
  )
}

const at = (col: number) => ({ "--col": col }) as CSSProperties

export default function NavRule() {
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)

  // Un punto invisible justo encima de la línea: cuando sale por arriba de la
  // pantalla, la línea ha llegado arriba del todo (sin escuchar el scroll).
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) =>
      setStuck(!e.isIntersecting && e.boundingClientRect.top < 0),
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div ref={sentinel} data-nav-sentinel className={styles.sentinel} aria-hidden="true" />
      <header className={styles.nav} data-stuck={stuck || undefined}>
        <div className={styles.thick} aria-hidden="true" />

        {/* Navbar: el espacio entre la línea gruesa y la fina. */}
        <nav className={styles.bar} aria-label="Principal">
          <Link href="/" className={`${styles.item} ${styles.brand}`} style={at(1)} aria-label="Haul, inicio">
            <Mark />
            <span aria-hidden="true">Haul</span>
          </Link>

          <ul className={styles.list}>
            {SECTIONS.map((s) => (
              <li key={s.href} className={styles.item} style={at(s.col)}>
                <a href={s.href} className={styles.link}>
                  {s.label}
                  {s.count && <sup className={styles.count}>{s.count}</sup>}
                </a>
              </li>
            ))}
          </ul>

          <span className={`${styles.item} ${styles.meta}`} style={at(EDITION.col)}>
            {EDITION.label}
          </span>

          <a href={CTA.href} className={`${styles.item} ${styles.link} ${styles.cta}`}>
            {CTA.label}
            <span aria-hidden="true"> →</span>
          </a>
        </nav>

        <div className={styles.hair} aria-hidden="true" />
      </header>
    </>
  )
}
