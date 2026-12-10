import Hero from "@/components/Hero"
import NavRule from "@/components/NavRule"
import Scene from "@/components/Scene"
import SmoothScroll from "@/components/SmoothScroll"
import Intro from "@/components/intro/Intro"
import styles from "./page.module.css"

export default function Page() {
  return (
    <main className={styles.page}>
      <SmoothScroll />
      <Intro />
      <NavRule />
      <div className={styles.hero} data-hero-pin>
        <Hero />
      </div>
      {/* PROVISIONAL: siguiente sección (la escena de la frase ocurre aquí;
          incluye el tramo de la pausa). */}
      <section aria-label="Contenido" className="h-[420svh]" />
      <Scene />
    </main>
  )
}
