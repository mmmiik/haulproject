import Hero from "@/components/Hero"
import NavRule from "@/components/NavRule"
import Scene from "@/components/Scene"
import SmoothScroll from "@/components/SmoothScroll"
import Intro from "@/components/intro/Intro"
import { ABOUT, DESCRIPTION, KEYWORDS, SITE_NAME, SITE_URL, TAGLINE } from "@/lib/site"
import logoSvg from "@/lib/img/logo/mark-color.svg"
import styles from "./page.module.css"

// Datos estructurados (identidad del sitio) para buscadores y agentes de IA.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      slogan: TAGLINE,
      description: DESCRIPTION,
      logo: `${SITE_URL}${logoSvg.src}`,
      knowsAbout: KEYWORDS.slice(1),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: "es",
      description: DESCRIPTION,
      keywords: KEYWORDS.join(", "),
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

export default function Page() {
  return (
    <main className={styles.page}>
      <SmoothScroll />
      <Intro />
      {/* Mientras corre la intro, todo lo de debajo es inerte (no se puede
          tabular a enlaces que no se ven). */}
      <div data-intro-inert>
        <NavRule />
        <div className={styles.hero} data-hero-pin>
          <Hero />
        </div>
        {/* Recorrido de la escena de scroll. Su texto ("Sobre Haul") no se ve: lo
            leen lectores de pantalla, buscadores y agentes de IA en el HTML. */}
        <section aria-labelledby="sobre-haul" className="h-[420svh]">
          <div className="sr-only">
            <h2 id="sobre-haul">{ABOUT.title}</h2>
            {ABOUT.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
        <Scene />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </main>
  )
}
