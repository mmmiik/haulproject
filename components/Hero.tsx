"use client"

import HairlineGrid from "@/components/intro/HairlineGrid"
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"

const TEXT = "H A U L"
const WEIGHT = 900
const SIZE = 100 // tamaño de referencia; el SVG lo escala al ancho disponible
// Ancho de diseño: todas las medidas en px de abajo son para una pantalla de este ancho
// y se escalan proporcionalmente al ancho real, así la composición es idéntica en todas.
const DESIGN_W = 1920
const px = (n: number) => `calc(var(--u) * ${n})`
// Medidas verticales de los rectángulos. Igual que px en horizontal (--uy = --u), pero
// en pantallas verticales (móvil) --uy se calcula con la altura: así los rectángulos
// llenan la pantalla en vez de quedarse en una franja arriba (ver vars más abajo).
const py = (n: number) => `calc(var(--uy) * ${n})`

// Paleta
const INK = "#1a1a1a" // casi negro
const PAPER = "#f7f7f5" // blanco roto
const RED = "#e10600" // rojo intenso

// Cuadrado A: claro, 1244 × 769 (proporción áurea), una columna a la derecha del centro.
// Centrado en vertical respecto al B: sobresale lo mismo por arriba que por abajo.
const A: Rect = {
  w: 1244,
  h: 769,
  shift: 1,
  overlap: 0,
  centerOn: "b",
  trimRight: 80,
  bg: PAPER,
  ink: RED,
}
// Cuadrado B: oscuro, 1024 × 633 (proporción áurea), una columna a la izquierda del centro
// (dos columnas a la izquierda del A). Su borde superior queda a la mitad de la H.
const B = {
  w: 1024,
  h: 633,
  shift: -1,
  overlap: "h-middle" as const,
  nudge: -3.5,
  bg: INK,
  ink: PAPER,
}
// Zona donde se cruzan A y B.
const AB = { bg: RED, ink: INK }

// overlap: altura del título donde empieza el cuadrado (0 = arriba, 1 = abajo),
// o "h-middle" para que empiece justo a la mitad de la letra H.
// nudge: ajuste fino en px de diseño (negativo = más arriba).
// trimRight: recorta el cuadrado por la derecha sin mover su borde izquierdo.
// centerOn: nombre de otro cuadrado con el que se centra en vertical (ignora overlap y nudge).
type Rect = {
  w: number
  h: number
  shift: number
  overlap: number | "h-middle"
  nudge?: number
  trimRight?: number
  centerOn?: string
  bg: string
  ink: string
}

// hMid: mitad de la H, como fracción de la altura del título
type Box = { x: number; y: number; w: number; h: number; hMid: number }
type LayerName = "a" | "b" | "ab"

function Title({ box, font }: { box: Box; font: string }) {
  return (
    <svg
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      className="block h-auto w-full"
      aria-hidden="true"
    >
      <text
        x={0}
        y={0}
        fill="currentColor"
        style={{ font: `${WEIGHT} ${SIZE}px ${font}`, whiteSpace: "pre" }}
      >
        {TEXT}
      </text>
    </svg>
  )
}

// Una capa de color del tamaño de la sección, recortada (clip-path) a su rectángulo,
// con una copia del título en la misma posición que el original pintada en otro color.
// Al ir recortada (y no movida), la intro puede hacerla crecer desde el logo y las
// letras se ven siempre encima y del color correcto.
function Layer({
  name,
  clip,
  bg,
  ink,
  box,
  font,
}: {
  name: LayerName
  clip: string
  bg: string
  ink: string
  box: Box
  font: string
}) {
  return (
    <div
      data-layer={name}
      className="absolute inset-0"
      style={{ background: bg, clipPath: clip }}
    >
      <div
        className="absolute top-0 left-(--title-left) w-(--title-w)"
        style={{
          color: ink,
          // Se queda quieto aunque su capa suba, y se borra igual que el título.
          transform: "translateY(var(--rise, 0px))",
          clipPath: "inset(0 0 var(--erase-bottom, 0px) 0)",
        }}
      >
        <Title box={box} font={font} />
      </div>
    </div>
  )
}

// clip-path que deja ver solo el rectángulo de las variables --{name}-*.
const clipVars = (n: string) =>
  `inset(var(--${n}-top) calc(100% - var(--${n}-right)) calc(100% - var(--${n}-bottom)) var(--${n}-left))`

export default function Hero() {
  const ref = useRef<HTMLHeadingElement>(null)
  const [font, setFont] = useState<string | null>(null)
  const [box, setBox] = useState<Box | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const family = getComputedStyle(el).fontFamily
    const spec = `${WEIGHT} ${SIZE}px ${family}`

    // Mide la tinta real de las letras (sin márgenes del tipo de letra)
    // para que el texto toque exactamente los bordes.
    document.fonts.load(spec).then(() => {
      const ctx = document.createElement("canvas").getContext("2d")
      if (!ctx) return
      ctx.font = spec
      const m = ctx.measureText(TEXT)
      const h = ctx.measureText("H")
      const next = {
        x: -m.actualBoundingBoxLeft,
        y: -m.actualBoundingBoxAscent,
        w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
        h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
        hMid:
          (m.actualBoundingBoxAscent -
            h.actualBoundingBoxAscent +
            (h.actualBoundingBoxAscent + h.actualBoundingBoxDescent) / 2) /
          (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
      }
      setFont(family)
      setBox(next)
      // Publica la proporción del título para que otras capas (las líneas finísimas)
      // usen la altura de las letras como medida.
      const root = document.documentElement.style
      root.setProperty("--hero-title-ratio", String(next.h / next.w))
      root.setProperty("--hero-h-mid", String(next.hMid))
      // Bordes de letra para que las líneas de fondo cuadren con ellas
      // (fracción del ancho del título): H izq., H der., U izq., L der.
      const edge = (i: number, side: "left" | "right") => {
        const adv = ctx.measureText(TEXT.slice(0, i)).width
        const g = ctx.measureText(TEXT[i])
        const x =
          side === "left"
            ? adv - g.actualBoundingBoxLeft
            : adv + g.actualBoundingBoxRight
        return (x - next.x) / next.w
      }
      const edges = [
        edge(0, "left"),
        edge(0, "right"),
        edge(TEXT.indexOf("U"), "left"),
        edge(TEXT.length - 1, "right"),
      ]
      edges.forEach((f, i) => root.setProperty(`--hero-v${i}`, f.toFixed(5)))
      // Aviso para quien dependa de estas medidas (la escena de scroll).
      document.documentElement.dataset.heroMeasured = "1"
      window.dispatchEvent(new Event("haul:hero-measured"))
    })
  }, [])

  const rectVars = (name: string, r: Rect) => {
    const overlap = r.overlap === "h-middle" ? (box?.hMid ?? 0.5) : r.overlap
    return {
      [`--${name}-w`]: px(r.w - (r.trimRight ?? 0)),
      [`--${name}-h`]: py(r.h),
      // Centrado y desplazado `shift` columnas.
      [`--${name}-left`]: `calc(50cqw - ${px(r.w / 2)} + var(--col) * ${r.shift})`,
      // Pisa el título a la altura `overlap`.
      [`--${name}-top`]: r.centerOn
        ? `calc(var(--${r.centerOn}-top) + (var(--${r.centerOn}-h) - var(--${name}-h)) / 2)`
        : `calc(var(--title-h) * ${overlap} + ${py(r.nudge ?? 0)})`,
      [`--${name}-right`]: `calc(var(--${name}-left) + var(--${name}-w))`,
      [`--${name}-bottom`]: `calc(var(--${name}-top) + var(--${name}-h))`,
    }
  }

  // Todo se calcula en unidades del ancho de la sección (cqw), así las copias
  // del título dentro de cada zona coinciden con el original.
  const vars = {
    "--u": `calc(100cqw / ${DESIGN_W})`, // 1px de diseño
    // 1px de diseño en vertical: igual que --u en pantallas apaisadas; en verticales,
    // proporcional a la altura (el diseño mide 1080 de alto, se deja aire abajo).
    // En móvil se limita a 1,8 veces --u: composición compacta arriba, sin
    // rectángulos que ocupen toda la altura.
    "--uy": `max(var(--u), min(calc(100svh / 1080 * 0.82), calc(var(--u) * 1.8)))`,
    "--col": "calc(100cqw / 12)",
    "--title-left": "var(--col)",
    "--title-w": "calc(var(--col) * 10)",
    "--title-h": `calc(var(--title-w) * ${box ? box.h / box.w : 0})`,
    ...rectVars("a", A),
    ...rectVars("b", B),
    "--ab-left": "max(var(--a-left), var(--b-left))",
    "--ab-top": "max(var(--a-top), var(--b-top))",
    "--ab-w": "max(0px, min(var(--a-right), var(--b-right)) - var(--ab-left))",
    "--ab-h": "max(0px, min(var(--a-bottom), var(--b-bottom)) - var(--ab-top))",
    "--ab-right": "calc(var(--ab-left) + var(--ab-w))",
    "--ab-bottom": "calc(var(--ab-top) + var(--ab-h))",
  } as CSSProperties

  const ready = box && font

  return (
    <section className="relative h-svh w-full overflow-hidden">
      {/* Líneas finísimas de fondo (las mismas de la intro, que se quedan).
          Se pintan con el título ya medido para no moverse después (CLS). */}
      {/* Las verticales de fuera (H izq. y L der.) no van aquí: son infinitas y
          las dibuja la escena de scroll (components/Scene.tsx). */}
      {ready && <HairlineGrid position="absolute" omit={[0, 3]} />}

      <div
        className="[container-type:inline-size] absolute inset-0"
        style={vars}
      >
        {/* El texto real va en el HTML del servidor (SEO); el SVG es solo dibujo. */}
        <h1
          ref={ref}
          data-hero-title
          className="absolute top-0 left-(--title-left) m-0 w-(--title-w) leading-none"
          style={{
            color: INK,
            clipPath: "inset(0 0 var(--erase-bottom, 0px) 0)",
          }}
        >
          <span className="sr-only">Haul: diez objetos cada semana</span>
          {ready && <Title box={box} font={font} />}
        </h1>

        {/* Los rectángulos dependen de la medida del título: se pintan solo cuando
            ya está medida, en su sitio final, para no provocar saltos (CLS). */}
        {ready && (
          <>
            {/* Cajas invisibles con la posición de reposo de cada rectángulo:
                las usa la intro para medir. */}
            {(["a", "b", "ab"] as const).map((n) => (
              <div
                key={n}
                data-hero={n}
                className="invisible absolute"
                style={{
                  left: `var(--${n}-left)`,
                  top: `var(--${n}-top)`,
                  width: `var(--${n}-w)`,
                  height: `var(--${n}-h)`,
                }}
              />
            ))}
            {/* Envoltorio que la escena recorta: la línea inclinada borra los
                rectángulos a su paso. */}
            <div data-erase className="absolute inset-0">
              <Layer
                name="a"
                clip={clipVars("a")}
                bg={A.bg}
                ink={A.ink}
                box={box}
                font={font}
              />
              <Layer
                name="b"
                clip={clipVars("b")}
                bg={B.bg}
                ink={B.ink}
                box={box}
                font={font}
              />
              <Layer
                name="ab"
                clip={clipVars("ab")}
                bg={AB.bg}
                ink={AB.ink}
                box={box}
                font={font}
              />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
