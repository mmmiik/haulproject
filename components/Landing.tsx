import type { CSSProperties, ReactNode } from "react"
import { LOGO_GEOMETRY, LOGO_UNITS } from "@/lib/logo"
import Reveal from "./Reveal"
import Subscribe from "./Subscribe"
import styles from "./landing.module.css"

// Secciones tras la escena de scroll: propuesta de valor y suscripción (CTA).
// El pie (Footer) va aparte, fuera del <main>.
// Mismo lenguaje que el resto: rejilla de 12 columnas, líneas finísimas que se
// dibujan desde el centro y textos que suben tras su máscara de línea.

const POINTS = [
  {
    title: "Una edición por semana",
    text: "Cada edición reúne diez objetos nuevos. Ni más ni menos: lo justo para descubrir algo sin perder la tarde.",
  },
  {
    title: "Variedad antes que volumen",
    text: "Objetos de mundos distintos —diseño, cocina, tecnología, papelería, viaje— elegidos uno a uno.",
  },
  {
    title: "Un archivo abierto",
    text: "Las ediciones anteriores se quedan publicadas para volver a ellas cuando quieras.",
  },
]

// Texto que sube tras su máscara de línea (escalonado con --k).
function Line({ children, k = 0 }: { children: ReactNode; k?: number }) {
  return (
    <span className={styles.mask}>
      <span style={{ "--k": k } as CSSProperties}>{children}</span>
    </span>
  )
}

function Mark({ className }: { className?: string }) {
  const { ink, paper, cross } = LOGO_GEOMETRY
  return (
    <svg
      viewBox={`0 0 ${LOGO_UNITS} ${LOGO_UNITS}`}
      className={className}
      aria-hidden="true"
    >
      <rect
        x={paper.x}
        y={paper.y}
        width={paper.w}
        height={paper.h}
        fill="var(--haul-paper)"
      />
      <rect
        x={ink.x}
        y={ink.y}
        width={ink.w}
        height={ink.h}
        fill="var(--haul-ink)"
      />
      <rect
        x={cross.x}
        y={cross.y}
        width={cross.w}
        height={cross.h}
        fill="var(--haul-red)"
      />
    </svg>
  )
}

export default function Landing() {
  return (
    <>
      {/* ---- Propuesta de valor ---- */}
      <section
        id="que-es"
        aria-labelledby="que-es-title"
        className={styles.section}
      >
        <Reveal className={styles.inner}>
          <div className={styles.rule} aria-hidden="true" />
          <p className={styles.eyebrow}>
            <Line>01 — Qué es Haul</Line>
          </p>
          <h2 id="que-es-title" className={styles.headline}>
            <Line k={1}>Diez objetos.</Line>
            <Line k={2}>Cada semana.</Line>
          </h2>
          <ol className={styles.points}>
            {POINTS.map((p, i) => (
              <li key={p.title} className={styles.point}>
                <div className={styles.pointRule} aria-hidden="true" />
                <span className={styles.num} aria-hidden="true">
                  <Line k={3 + i}>{String(i + 1).padStart(2, "0")}</Line>
                </span>
                <h3 className={styles.pointTitle}>
                  <Line k={3 + i}>{p.title}</Line>
                </h3>
                <p className={styles.pointText}>{p.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* ---- Llamada a la acción ---- */}
      <section
        id="suscribete"
        aria-labelledby="suscribete-title"
        className={styles.section}
      >
        <Reveal className={`${styles.inner} ${styles.cta}`}>
          <div className={styles.rule} aria-hidden="true" />
          <p className={styles.eyebrow}>
            <Line>02 — Suscríbete</Line>
          </p>
          {/* Cuadrado rojo (el cruce del logo) que se recorta sobre el titular. */}
          <div className={styles.square} aria-hidden="true" />
          <h2 id="suscribete-title" className={styles.headline}>
            <Line k={1}>Recibe la</Line>
            <Line k={2}>próxima edición.</Line>
          </h2>
          <p className={styles.lead}>
            Diez objetos en tu correo, una vez por semana. Sin ruido.
          </p>
          <Subscribe />
        </Reveal>
      </section>
    </>
  )
}

// Pie de página (landmark contentinfo, fuera del <main>).
export function Footer() {
  return (
    <footer id="contacto" className={styles.footer}>
      <div className={styles.rule} aria-hidden="true" data-static />
      <div className={styles.footGrid}>
        <p className={styles.footBrand}>
          <Mark className={styles.footMark} />
          <span>Haul</span>
        </p>
        <p className={styles.footTag}>For people in search of variety.</p>
        <nav aria-label="Pie de página" className={styles.footNav}>
          <ul>
            <li>
              <a href="#manifiesto">Manifiesto</a>
            </li>
            <li>
              <a href="#que-es">Qué es Haul</a>
            </li>
            <li>
              <a href="#suscribete">Suscríbete</a>
            </li>
          </ul>
        </nav>
        <p className={styles.footMeta}>
          Edición Nº 1 · © 2026 Haul · Proyecto final DAW2
        </p>
      </div>
    </footer>
  )
}
