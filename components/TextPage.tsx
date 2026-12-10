import Link from "next/link"
import { LOGO_GEOMETRY, LOGO_UNITS } from "@/lib/logo"
import { TEXT_PAGES, type TextPageData } from "@/lib/pages"
import styles from "./textPage.module.css"

// Plantilla de las páginas de texto (sobre Haul, contacto, privacidad): misma
// rejilla de 12 columnas, línea gruesa bajo la cabecera y líneas finísimas.
export default function TextPage({ page }: { page: TextPageData }) {
  const { ink, paper, cross } = LOGO_GEOMETRY
  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <svg viewBox={`0 0 ${LOGO_UNITS} ${LOGO_UNITS}`} className={styles.mark} aria-hidden="true">
            <rect x={paper.x} y={paper.y} width={paper.w} height={paper.h} fill="var(--haul-paper)" />
            <rect x={ink.x} y={ink.y} width={ink.w} height={ink.h} fill="var(--haul-ink)" />
            <rect x={cross.x} y={cross.y} width={cross.w} height={cross.h} fill="var(--haul-red)" />
          </svg>
          <span>Haul</span>
        </Link>
        <nav aria-label="Páginas" className={styles.nav}>
          <ul>
            {TEXT_PAGES.map((p) => (
              <li key={p.path}>
                <Link href={p.path} aria-current={p.path === page.path ? "page" : undefined}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className={styles.main}>
        <h1 className={styles.title}>{page.title}</h1>
        <p className={styles.lead}>{page.description}</p>
        {page.sections.map((s) => (
          <section key={s.heading} className={styles.section}>
            <h2>{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
      </main>

      <footer className={styles.footer}>
        <Link href="/">← Volver a la portada</Link>
        <span>Edición Nº 1 · Haul</span>
      </footer>
    </div>
  )
}
