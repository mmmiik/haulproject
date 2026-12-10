"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import type { CSSProperties } from "react"
import HairlineGrid from "./HairlineGrid"
import InlineScript from "./InlineScript"
import styles from "./intro.module.css"
import { LOGO_GEOMETRY, LOGO_UNITS } from "@/lib/logo"

const ID = "haul-intro"
const STORAGE_KEY = "haul:intro-seen"
// Progreso real: carga de las fuentes, con un mínimo de tiempo para que la
// animación no parezca cortada. (La intro no usa imágenes: todo es CSS, así no
// se descarga nada extra.)
const FILL_START = 900 // ms: el progreso empieza cuando la rejilla ya está dibujada
const MIN_FILL = 2400 // ms: duración mínima de 0 → 1 (las 10 celdas)
const SMOOTH = 160 // ms: suavizado del número (constante de tiempo)
// Plegado al logo.
const FOLD_DELAY = 150 // ms de pausa con la rejilla llena antes de plegar
const FOLD = 800 // ms que dura el plegado
// Salida: el logo ES la portada en pequeño. Sus tres piezas crecen directamente
// hasta los rectángulos del Hero (claro → A, oscuro → B, cruce → zona roja),
// en línea recta, y el título aparece a la vez.
const LOGO_HOLD = 150 // ms con el logo formado (lo justo para leerlo)
const EXPAND = 650 // ms: del logo a la composición del Hero
const EXPAND_EASE = "cubic-bezier(.45, 0, .25, 1)"
// Pieza del logo (en la intro) → capa del Hero.
const LOGO_TO_HERO = [
  { hero: "a", piece: '[data-color="paper"]' },
  { hero: "b", piece: '[data-color="ink"]' },
  { hero: "ab", piece: "[data-cross]" },
] as const
// Frase de carga: lo que está pasando (se reúnen los diez objetos de la edición).
const PHRASE = "Reuniendo los diez objetos de esta semana"
const COLS = 5
const ROWS = 2
// Tamaño de la u del logo final, en celdas (logo completo = 4u = 2,8 celdas).
const LOGO_U = 0.7

// Orden de relleno (no correlativo) y color de cada celda.
// cell: 0–9, de izquierda a derecha y de arriba abajo (fila 0: 0–4, fila 1: 5–9).
// from: lado desde el que se destapa el color.
type Fill = {
  cell: number
  color: "ink" | "paper" | "red"
  from: "left" | "right" | "top" | "bottom" | "center"
}
const FILLS: Fill[] = [
  { cell: 6, color: "ink", from: "bottom" },
  { cell: 2, color: "paper", from: "left" },
  { cell: 9, color: "ink", from: "top" },
  { cell: 0, color: "red", from: "center" },
  { cell: 4, color: "paper", from: "right" },
  { cell: 7, color: "paper", from: "top" },
  { cell: 1, color: "ink", from: "left" },
  { cell: 8, color: "red", from: "bottom" },
  { cell: 3, color: "ink", from: "right" },
  { cell: 5, color: "paper", from: "center" },
]

// Geometría del logo colocada en el centro de la rejilla (en celdas).
const LOGO_SIZE = LOGO_UNITS * LOGO_U
const LOGO_X = COLS / 2 - LOGO_SIZE / 2
const LOGO_Y = ROWS / 2 - LOGO_SIZE / 2
const TARGET = { ink: LOGO_GEOMETRY.ink, paper: LOGO_GEOMETRY.paper, red: LOGO_GEOMETRY.cross }
const CROSS = LOGO_GEOMETRY.cross

// Hacia dónde va cada celda: desplazamiento de su centro y escala final.
function foldTarget(f: Fill) {
  const g = TARGET[f.color]
  const col = f.cell % COLS
  const row = Math.floor(f.cell / COLS)
  return {
    dx: LOGO_X + (g.x + g.w / 2) * LOGO_U - (col + 0.5),
    dy: LOGO_Y + (g.y + g.h / 2) * LOGO_U - (row + 0.5),
    s: g.w * LOGO_U,
  }
}

// Curva suave y simétrica: las celdas viajan en línea recta, sin acelerones.
const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

type State = "running" | "done"

// ¿Hay que saltarse la intro? Ya vista en esta sesión o movimiento reducido.
function shouldSkip() {
  try {
    return (
      sessionStorage.getItem(STORAGE_KEY) === "1" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
  } catch {
    return false
  }
}

// Misma comprobación, en línea, para aplicarla antes del primer pintado.
const SKIP_SCRIPT = `(function(){try{if(sessionStorage.getItem(${JSON.stringify(STORAGE_KEY)})==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches){document.getElementById(${JSON.stringify(ID)}).setAttribute("data-state","done")}}catch(e){}})()`

const subscribeNothing = () => () => {}

export default function Intro() {
  const [state, setState] = useState<State>(() =>
    typeof window !== "undefined" && shouldSkip() ? "done" : "running",
  )
  const [run, setRun] = useState(0) // cambia al reiniciar (tecla R en desarrollo)
  const [count, setCount] = useState(0) // celdas rellenas (0–10)
  const [loaded, setLoaded] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  // false durante el SSR y la hidratación, true después.
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false)

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1")
    } catch {}
    setState("done")
  }, [])

  // Línea de tiempo con requestAnimationFrame. Las variables se escriben
  // directamente en el DOM (sin re-render por fotograma):
  //   --p     progreso del relleno (0–1)
  //   --f     plegado al logo (0–1, ya suavizado)
  //   data-logo  el logo está formado (aparece el cruce rojo)
  //   data-phase "settle": la intro se vacía y el Hero crece desde el logo
  // React solo se actualiza cuando cambia el número de celdas.
  useEffect(() => {
    const el = rootRef.current
    if (state !== "running" || !el) return

    // La intro siempre arranca con la página arriba del todo (el navegador puede
    // restaurar el scroll al recargar); el scroll se libera al terminar.
    history.scrollRestoration = "manual"
    window.scrollTo(0, 0)

    const setVars = (p: number, f: number) => {
      el.style.setProperty("--p", p.toFixed(4))
      el.style.setProperty("--f", f.toFixed(4))
      el.toggleAttribute("data-logo", f >= 1)
    }

    let fontsDone = false
    let cancelled = false
    document.fonts.ready.then(() => { fontsDone = true })

    const start = performance.now()
    let last = start
    let shown = 0
    let lastCount = 0
    let foldStart = 0 // 0 = aún no ha empezado
    let raf = 0
    const timers: ReturnType<typeof setTimeout>[] = []
    el.removeAttribute("data-phase")
    el.style.background = ""
    setVars(0, 0)

    const anims: Animation[] = []
    const after = (a: Animation, fn: () => void) =>
      a.finished.then(() => { if (!cancelled) fn() }, () => {})

    // Salida: se anima el propio Hero (que está debajo). Sus capas, recortadas
    // con clip-path, parten del tamaño y sitio exactos de cada pieza del logo y
    // crecen hasta su rectángulo de reposo. Como las copias del título van dentro
    // de cada capa, las letras se ven siempre encima y del color correcto.
    const exit = () => {
      const parts = LOGO_TO_HERO.map((p) => ({
        layer: document.querySelector<HTMLElement>(`[data-layer="${p.hero}"]`),
        from: el.querySelector(p.piece)?.getBoundingClientRect(),
        to: document.querySelector(`[data-hero="${p.hero}"]`)?.getBoundingClientRect(),
      }))
      if (parts.some((p) => !p.layer || !p.from || !p.to?.width)) return finish()

      // clip-path de la capa (que ocupa toda la pantalla) que deja ver solo r.
      const insetOf = (layer: HTMLElement, r: DOMRect) => {
        const L = layer.getBoundingClientRect()
        return `inset(${r.top - L.top}px ${L.right - r.right}px ${L.bottom - r.bottom}px ${r.left - L.left}px)`
      }

      // En el mismo fotograma: la intro se vuelve transparente (debajo, el Hero
      // tiene sus capas ya colocadas sobre el logo, así que no se nota el cambio).
      const opts = { duration: EXPAND, easing: EXPAND_EASE, fill: "both" as const }
      const heroAnims = parts.map(({ layer, from, to }) =>
        layer!.animate([{ clipPath: insetOf(layer!, from!) }, { clipPath: insetOf(layer!, to!) }], opts),
      )
      const title = document.querySelector<HTMLElement>("[data-hero-title]")
      if (title) heroAnims.push(title.animate([{ opacity: 0 }, { opacity: 1 }], opts))
      anims.push(...heroAnims)
      el.setAttribute("data-phase", "settle")
      el.style.background = "transparent"

      // Al terminar, el Hero vuelve a su CSS (idéntico al final de la animación).
      after(heroAnims[0], () => {
        heroAnims.forEach((a) => a.cancel())
        finish()
      })
    }

    const tick = (now: number) => {
      // Relleno
      if (shown < 1) {
        const load = fontsDone ? 1 : 0
        const time = clamp01((now - start - FILL_START) / MIN_FILL)
        const target = Math.min(load, time)
        shown += (target - shown) * (1 - Math.exp(-(now - last) / SMOOTH))
        if (target === 1 && shown > 0.995) shown = 1

        const c = Math.floor(shown * FILLS.length + 1e-6)
        if (c !== lastCount) {
          lastCount = c
          setCount(c)
        }
        if (shown === 1) {
          setLoaded(true)
          foldStart = now + FOLD_DELAY
        }
      }
      last = now

      // Plegado
      const f = foldStart ? clamp01((now - foldStart) / FOLD) : 0
      setVars(shown, easeInOutQuad(f))

      if (f >= 1) timers.push(setTimeout(exit, LOGO_HOLD))
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      anims.forEach((a) => a.cancel())
    }
  }, [state, run, finish])

  // Lo que hay debajo no se puede tabular ni leer mientras corre la intro.
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-intro-inert]")
    els.forEach((el) => (el.inert = state === "running"))
    return () => els.forEach((el) => (el.inert = false))
  }, [state])

  // Atajo oculto (no se muestra en pantalla): la barra espaciadora salta la intro.
  useEffect(() => {
    if (state !== "running") return
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return
      e.preventDefault()
      finish()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [state, finish])

  // Por lo demás no se puede saltar (sale una vez por sesión y nunca con
  // movimiento reducido). Solo en desarrollo: R la reinicia.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return
    const onKey = (e: KeyboardEvent) => {
      if (
        process.env.NODE_ENV === "development" &&
        e.key.toLowerCase() === "r" &&
        !e.ctrlKey && !e.metaKey && !e.altKey &&
        !(e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]"))
      ) {
        try {
          sessionStorage.removeItem(STORAGE_KEY)
        } catch {}
        setState("running")
        setCount(0)
        setLoaded(false)
        setRun((n) => n + 1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Tras hidratar, si ha terminado, se desmonta.
  if (hydrated && state === "done") return null

  return (
    <>
      <div
        id={ID}
        data-state={state}
        ref={rootRef}
        suppressHydrationWarning
        className="haul-intro fixed inset-0 z-100 bg-(--haul-bg)"
      >
        {/* key={run}: al reiniciar (R) se vuelven a montar y las animaciones empiezan de cero */}
        <div key={run} className={styles.stage}>
          {/* Las líneas no se desvanecen: siguen en el home (mismas posiciones). */}
          <HairlineGrid />
          <CellGrid count={count} />

          <p className={`${styles.phrase} ${styles.fadeOut}`}>
            <Masked delay={600}>{PHRASE}</Masked>
          </p>

          <div className={`${styles.foot} ${styles.footCenter} ${styles.fadeOut}`} aria-hidden="true">
            <Masked delay={800}>{String(count).padStart(2, "0")}</Masked>
          </div>
        </div>

        <p role="status" className="sr-only">
          {loaded ? "Contenido cargado" : ""}
        </p>
      </div>
      <InlineScript html={SKIP_SCRIPT} />
    </>
  )
}

// Rejilla de 2 × 5 celdas cuadradas, dibujada con líneas de 1 px,
// con sus rellenos y el cruce rojo final del logo.
function CellGrid({ count }: { count: number }) {
  let i = 0
  const line = (dir: "h" | "v", pos: string) => (
    <div
      key={`${dir}${i}`}
      data-line={dir}
      style={{ "--i": i++, [dir === "h" ? "top" : "left"]: pos } as CSSProperties}
    />
  )
  return (
    <div className={styles.cells} aria-hidden="true">
      {FILLS.map((f, k) => {
        const t = foldTarget(f)
        return (
          <div
            key={f.cell}
            className={styles.fill}
            data-color={f.color}
            data-from={f.from}
            data-on={k < count || undefined}
            style={
              {
                "--col": f.cell % COLS,
                "--row": Math.floor(f.cell / COLS),
                "--dx": t.dx,
                "--dy": t.dy,
                "--s": t.s,
              } as CSSProperties
            }
          />
        )
      })}
      <div
        data-cross
        className={styles.cross}
        style={
          {
            "--x": LOGO_X + CROSS.x * LOGO_U,
            "--y": LOGO_Y + CROSS.y * LOGO_U,
            "--w": CROSS.w * LOGO_U,
          } as CSSProperties
        }
      />
      {Array.from({ length: ROWS + 1 }, (_, r) => line("h", `calc((100% - 1px) * ${r / ROWS})`))}
      {Array.from({ length: COLS + 1 }, (_, c) => line("v", `calc((100% - 1px) * ${c / COLS})`))}
    </div>
  )
}

// Texto que entra con máscara de línea.
function Masked({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className={styles.mask}>
      <span style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</span>
    </span>
  )
}
