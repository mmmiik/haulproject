"use client"

import { useEffect, useRef, type CSSProperties } from "react"
import { SCROLL_EVENT } from "./SmoothScroll"
import styles from "./scene.module.css"

// Escena de scroll (de la portada a la siguiente sección).
//
// A) Línea DERECHA (borde derecho de la L): infinita, anclada arriba. Con el scroll
//    se inclina como una "/" hasta ANGLE y borra los rectángulos que deja a su derecha.
// B) Línea IZQUIERDA (borde izquierdo de la H): infinita. Al llegar a la frase se
//    desliza hacia la derecha como un telón: la frase aparece a su izquierda.
//    Bajo el cruce de las dos líneas, una forma roja infinita hacia abajo (la cuña
//    entre la vertical y la inclinada); las letras que pisa cambian de color.
// C) Pausa: con la frase en el centro, la escena se queda fija durante PIN pantallas
//    de scroll. La línea derecha sigue inclinándose (gira sobre el cruce, que no se
//    mueve) y la forma roja se abre. Después aparece una línea horizontal que sube
//    hacia el cruce y corta: lo que queda por debajo (forma y frase) desaparece.
//    Después la página sigue bajando.
//
// Todo se calcula en JS una vez por fotograma (solo cuando hay scroll) y se
// escribe con transform / clip-path: sin re-render de React.

// Frase, una línea por grupo (alineada a la derecha contra la línea izquierda).
const PHRASE = ["For people", "in search", "of variety."]
const ANGLE = 34 // inclinación final respecto a la vertical (= 56° respecto a la horizontal)
const TILT_SCREENS = 0.5 // pantallas de scroll que tarda en inclinarse
// Durante la inclinación la portada no baja: se queda fija (pausa A) mientras la
// navbar sube borrando "HAUL" y los rectángulos suben por su cuenta.
const RISE = 1.2 // velocidad a la que suben los rectángulos (1 = la del scroll)
// Pausa
const PIN = 1.5 // pantallas de scroll con la escena fija
const KEEP_TILT = 22 // grados que la línea derecha sigue inclinándose durante la pausa
const CUT_START = 0.35 // progreso de la pausa en el que aparece la línea de corte
const CUT_FROM = 0.92 // la línea de corte aparece a esta altura de la pantalla (0 = arriba)

const clamp = (min: number, v: number, max: number) =>
  Math.min(max, Math.max(min, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rad = (deg: number) => (deg * Math.PI) / 180

export default function Scene() {
  const rootRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLHeadingElement>(null)
  const triRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLParagraphElement>(null)
  const cutRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current!
    const right = rightRef.current!
    const left = leftRef.current!
    const text = textRef.current!
    const tri = triRef.current!
    const copy = copyRef.current!
    const cut = cutRef.current!
    // Con "reducir movimiento" la escena se muestra estática (estado final).
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let geo: ReturnType<typeof measure> = null
    let raf = 0

    // Geometría (solo al cargar y al cambiar el tamaño).
    function measure() {
      const cs = getComputedStyle(document.documentElement)
      const v0 = parseFloat(cs.getPropertyValue("--hero-v0"))
      const v3 = parseFloat(cs.getPropertyValue("--hero-v3"))
      if (Number.isNaN(v0) || Number.isNaN(v3)) return null // el Hero aún no ha medido

      const W = root.clientWidth
      const vh = window.innerHeight
      const col = W / 12
      const titleW = col * 10
      const xR = col + titleW * v3 - 1 // línea derecha (pivote arriba)
      const xL0 = col + titleW * v0 // línea izquierda, en reposo (borde de la H)
      const tanF = Math.tan(rad(ANGLE))
      const triH = clamp(220, vh * 0.75, 820) // alto del triángulo

      // La frase empieza en la columna 2 y la línea izquierda se detiene pegada
      // a su borde derecho (así la frase queda entera a su izquierda).
      const SHIFT = -30 // ajuste fino de la frase y de la línea izquierda (px)
      const textLeft = col * 2 + SHIFT
      for (const el of [text, copy]) el.style.left = `${textLeft}px`
      const textW = text.offsetWidth
      const textH = text.offsetHeight
      const xL1 = Math.min(textLeft + textW + 2, xR - 40)

      // Cruce final y frase dentro del tercio superior del triángulo.
      const yCross = (xR - xL1) / tanF
      const textTop = yCross + triH * 0.32
      for (const el of [text, copy]) el.style.top = `${textTop}px`

      // La pausa empieza cuando la frase está centrada en la pantalla.
      const pinStart = Math.max(0, textTop + textH / 2 - vh / 2)

      // Espacio de scroll que necesita la escena: el contenido siguiente empieza a
      // asomar justo cuando termina la pausa de la frase.
      const spacer = document.querySelector<HTMLElement>("[data-scene-spacer]")
      if (spacer) {
        const end = still
          ? textTop + textH + vh * 0.3
          : vh * TILT_SCREENS + pinStart + vh * PIN + vh * 0.9
        spacer.style.height = `${Math.max(vh * 0.5, end - spacer.offsetTop)}px`
      }
      // Largo de las líneas: de sobra para cruzar toda la escena en cualquier ángulo.
      const len = 2 * (root.clientHeight + W + vh * PIN)
      for (const el of [left, right]) el.style.height = `${len}px`

      const sceneH = root.clientHeight
      // El envoltorio de los rectángulos del Hero (se mide aquí, no en cada fotograma).
      const erase = document.querySelector<HTMLElement>("[data-erase]")
      const eraseH = erase?.clientHeight ?? 0
      // Portada (para fijarla), alto de las letras y posición de la navbar.
      const heroPin = document.querySelector<HTMLElement>("[data-hero-pin]")
      const ratio = parseFloat(cs.getPropertyValue("--hero-title-ratio")) || 0.2
      const th = titleW * ratio
      const navTop =
        (document.querySelector<HTMLElement>("[data-nav-sentinel]")
          ?.offsetTop ?? 0) + 1
      return {
        heroPin,
        th,
        navTop,
        vh,
        xR,
        xL0,
        xL1,
        textTop,
        textLeft,
        textW,
        textH,
        yCross,
        pinStart,
        len,
        sceneH,
        erase,
        eraseH,
      }
    }

    // Coloca una línea centrada en (x, y) y girada `deg` grados respecto a la vertical.
    const place = (
      el: HTMLElement,
      x: number,
      y: number,
      deg: number,
      len: number
    ) => {
      el.style.transform = `translate(${x}px, ${y - len / 2}px) rotate(${deg}deg)`
    }

    let lastY = NaN
    function render(force = false) {
      raf = 0
      if (!geo) geo = measure()
      if (!geo) return
      // Una sola vez por posición de scroll (pueden llegar varios avisos por fotograma).
      if (!force && window.scrollY === lastY) return
      lastY = window.scrollY
      const {
        vh,
        xR,
        xL0,
        xL1,
        textTop,
        textLeft,
        textW,
        textH,
        yCross,
        pinStart,
        len,
        sceneH,
        erase,
        eraseH,
        heroPin,
        th,
        navTop,
      } = geo
      const y = window.scrollY

      // Con "reducir movimiento" la escena es estática: todo en su estado final,
      // sin pausas ni elementos ligados al scroll.
      // ---- Pausa A (portada fija mientras se inclina la línea).
      const PA = vh * TILT_SCREENS
      const pinnedA = still ? 0 : clamp(0, y, PA)
      // Scroll "efectivo" para lo que viene después (la frase): empieza al acabar A.
      const ys = y - pinnedA
      if (heroPin && !still) {
        heroPin.style.transform = pinnedA ? `translateY(${pinnedA}px)` : ""
        // La navbar (sticky) sube con el scroll; las letras de HAUL se borran a
        // su paso: solo queda visible lo que está por encima de la línea gruesa.
        const lineY = Math.max(0, navTop - y)
        heroPin.style.setProperty(
          "--erase-bottom",
          `${Math.max(0, th - lineY)}px`
        )
      }

      // ---- C) Pausa de la frase: la escena entera baja lo mismo que el scroll.
      const pinned = still ? 0 : clamp(0, ys - pinStart, vh * PIN)
      const q = pinned / (vh * PIN) // progreso de la pausa (0–1)
      const shift = pinnedA + pinned
      root.style.transform = shift ? `translateY(${shift}px)` : ""
      // La línea derecha sigue inclinándose durante toda la pausa.
      const extra = KEEP_TILT * q

      // ---- A) Inclinación de la línea derecha (pivote arriba).
      const p1 = still ? 1 : clamp(0, y / PA, 1)
      const deg = ANGLE * p1
      const tan = Math.tan(rad(deg))

      // Los rectángulos suben (el título dentro de ellos se contrarresta con
      // --rise para no moverse) y la línea borra lo que dejan a su derecha. El
      // recorte va en coordenadas del envoltorio, que ha subido `rise`.
      if (erase) {
        const rise = pinnedA * RISE
        erase.style.transform = rise ? `translateY(${-rise}px)` : ""
        erase.style.setProperty("--rise", `${rise}px`)
        if (deg === 0) erase.style.removeProperty("clip-path")
        else {
          const H = eraseH + rise
          erase.style.clipPath = `polygon(0 0, ${xR + rise * tan}px 0, ${xR - (H - rise) * tan}px ${H}px, 0 ${H}px)`
        }
      }

      // ---- B) Línea izquierda: telón hacia la derecha (con ease-out).
      const t2 = still ? 1 : clamp(0, (ys + vh - textTop) / (vh * 0.6), 1)
      const p2 = 1 - (1 - t2) ** 2
      const xL = lerp(xL0, xL1, p2)
      const hidden = clamp(0, textLeft + textW - xL, textW)

      // ---- Línea de corte: aparece abajo y sube hasta el cruce.
      const cutting = q >= CUT_START
      root.toggleAttribute("data-cutting", cutting)
      let cutY = Infinity
      if (cutting) {
        const from = pinStart + vh * CUT_FROM // (en coordenadas de la escena fija)
        const k = clamp(0, (q - CUT_START) / (1 - CUT_START), 1)
        cutY = lerp(from, yCross, 1 - (1 - k) ** 2)
        cut.style.translate = `0 ${cutY}px`
      }

      // La frase: telón por la derecha y corte por abajo.
      const below = Number.isFinite(cutY) ? textTop + textH - cutY : -9999
      const reveal = `inset(-200px ${hidden}px ${clamp(-200, below, textH + 200)}px -200px)`
      text.style.clipPath = reveal
      copy.style.clipPath = reveal

      // Líneas: antes de la pausa, la derecha gira sobre su pivote de arriba; en la
      // pausa sigue inclinándose sobre el cruce (que así no se mueve).
      const angR = deg + extra
      if (extra > 0) place(right, xL1, yCross, angR, len)
      else place(right, xR, 0, deg, len)
      place(left, xL, yCross, 0, len)

      // Forma roja: la cuña bajo el cruce, entre la vertical y la inclinada,
      // infinita hacia abajo hasta la línea de corte.
      const tanR = Math.tan(rad(Math.min(angR, 89)))
      if (tanR < 0.01) {
        tri.style.visibility = "hidden"
      } else {
        const yc = extra > 0 ? yCross : (xR - xL) / tanR
        const yb = Math.min(sceneH, cutY)
        tri.style.visibility = yb > yc ? "visible" : "hidden"
        tri.style.clipPath = `polygon(${xL}px ${yc}px, ${xL}px ${yb}px, ${xL - (yb - yc) * tanR}px ${yb}px)`
      }
    }

    // Se dibuja en el mismo momento en que cambia el scroll (sin esperar a otro
    // fotograma): el evento "scroll" llega justo antes de pintar, y el del scroll
    // suave justo después de mover la página.
    const onScroll = () => render()
    const onResize = () => {
      geo = null
      if (!raf) raf = requestAnimationFrame(() => render(true))
    }

    render(true)
    window.addEventListener(SCROLL_EVENT, onScroll)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("haul:hero-measured", onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener(SCROLL_EVENT, onScroll)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("haul:hero-measured", onResize)
    }
  }, [])

  // Cada línea de la frase va dentro de su máscara (para desaparecer hacia abajo).
  const lines = PHRASE.map((l, k) => (
    <span key={l} className={styles.mask}>
      <span style={{ "--k": k } as CSSProperties}>{l}</span>
    </span>
  ))

  return (
    <div ref={rootRef} className={styles.scene}>
      <div ref={leftRef} className={styles.line} aria-hidden="true" />
      <div ref={rightRef} className={styles.line} aria-hidden="true" />
      {/* Línea de corte (horizontal): se abre desde el centro y sube. */}
      <div ref={cutRef} className={styles.cut} aria-hidden="true" />

      {/* Titular principal de la página (h1): el manifiesto de Haul. */}
      <h1 ref={textRef} id="manifiesto" className={styles.phrase}>
        <span className="sr-only">Haul: </span>
        {lines}
      </h1>

      {/* Triángulo rojo; dentro, una copia de la frase en otro color: así la parte
          de las letras que pisa cambia de color. */}
      <div ref={triRef} className={styles.triangle} aria-hidden="true">
        <p ref={copyRef} className={`${styles.phrase} ${styles.phraseOnRed}`}>
          {lines}
        </p>
      </div>
    </div>
  )
}
