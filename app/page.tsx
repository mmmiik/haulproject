import Hero from "@/components/Hero"
import Landing, { Footer } from "@/components/Landing"
import NavRule from "@/components/NavRule"
import Scene from "@/components/Scene"
import SmoothScroll from "@/components/SmoothScroll"
import Intro from "@/components/intro/Intro"
import { DESCRIPTION, SITE_NAME, SITE_URL, TAGLINE } from "@/lib/site"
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
      url: SITE_URL,
      slogan: TAGLINE,
      description: DESCRIPTION,
      logo: `${SITE_URL}${logoSvg.src}`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "es",
      description: DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

export default function Page() {
  return (
    <div className={styles.page}>
      <SmoothScroll />
      <Intro />
      {/* Mientras corre la intro, todo lo de debajo es inerte (no se puede
          tabular a enlaces que no se ven). */}
      <div data-intro-inert>
        <NavRule />
        <main>
          <div className={styles.hero} data-hero-pin>
            <Hero />
          </div>
          {/* Espacio que recorre la escena de scroll (su alto lo ajusta Scene). */}
          <div className={styles.spacer} data-scene-spacer aria-hidden="true" />
          <Scene />
          <Landing />
        </main>
        <Footer />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  )
}
