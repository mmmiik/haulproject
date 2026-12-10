"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"

const TEXT = "H A U L"
const WEIGHT = 900
const SIZE = 100 // tamaño de referencia; el SVG lo escala al ancho disponible
// Ancho de diseño: todas las medidas en px de abajo son para una pantalla de este ancho
// y se escalan proporcionalmente al ancho real, así la composición es idéntica en todas.
const DESIGN_W = 1920
const px = (n: number) => `calc(var(--u) * ${n})`

// Paleta
const INK = "#1a1a1a" // casi negro
const PAPER = "#f7f7f5" // blanco roto
const RED = "#e10600" // rojo intenso

// Cuadrado A: claro, 1244 × 769 (proporción áurea), una columna a la derecha del centro.
// Centrado en vertical respecto al B: sobresale lo mismo por arriba que por abajo.
const A: Rect = { w: 1244, h: 769, shift: 1, overlap: 0, centerOn: "b", trimRight: 80, bg: PAPER, ink: RED }
// Cuadrado B: oscuro, 1024 × 633 (proporción áurea), una columna a la izquierda del centro
// (dos columnas a la izquierda del A). Su borde superior queda a la mitad de la H.
const B = { w: 1024, h: 633, shift: -1, overlap: "h-middle" as const, nudge: -3.5, bg: INK, ink: PAPER }
// Zona donde se cruzan A y B.
const AB = { bg: RED, ink: INK }

// overlap: altura del título donde empieza el cuadrado (0 = arriba, 1 = abajo),
// o "h-middle" para que empiece justo a la mitad de la letra H.
// nudge: ajuste fino en px de diseño (negativo = más arriba).
// trimRight: recorta el cuadrado por la derecha sin mover su borde izquierdo.
// centerOn: nombre de otro cuadrado con el que se centra en vertical (ignora overlap y nudge).
type Rect = { w: number; h: number; shift: number; overlap: number | "h-middle"; nudge?: number; trimRight?: number; centerOn?: string; bg: string; ink: string }

// hMid: mitad de la H, como fracción de la altura del título
type Box = { x: number; y: number; w: number; h: number; hMid: number }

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

// Una zona recortada con su color de fondo y una copia del título alineada
// al píxel con el original, pintada en otro color.
function Layer({
  left,
  top,
  width,
  height,
  bg,
  ink,
  box,
  font,
}: {
  left: string
  top: string
  width: string
  height: string
  bg: string
  ink: string
  box: Box | null
  font: string | null
}) {
  return (
    <div className="absolute overflow-hidden" style={{ left, top, width, height, background: bg }}>
      {box && font && (
        <div
          className="absolute w-(--title-w)"
          style={{
            left: `calc(var(--title-left) - ${left})`,
            top: `calc(${top} * -1)`,
            color: ink,
          }}
        >
          <Title box={box} font={font} />
        </div>
      )}
    </div>
  )
}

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
      setFont(family)
      setBox({
        x: -m.actualBoundingBoxLeft,
        y: -m.actualBoundingBoxAscent,
        w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
        h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
        hMid:
          (m.actualBoundingBoxAscent - h.actualBoundingBoxAscent +
            (h.actualBoundingBoxAscent + h.actualBoundingBoxDescent) / 2) /
          (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
      })
    })
  }, [])

  const rectVars = (name: string, r: Rect) => {
    const overlap = r.overlap === "h-middle" ? (box?.hMid ?? 0.5) : r.overlap
    return {
      [`--${name}-w`]: px(r.w - (r.trimRight ?? 0)),
      [`--${name}-h`]: px(r.h),
      // Centrado y desplazado `shift` columnas.
      [`--${name}-left`]: `calc(50cqw - ${px(r.w / 2)} + var(--col) * ${r.shift})`,
      // Pisa el título a la altura `overlap`.
      [`--${name}-top`]: r.centerOn
        ? `calc(var(--${r.centerOn}-top) + (var(--${r.centerOn}-h) - var(--${name}-h)) / 2)`
        : `calc(var(--title-h) * ${overlap} + ${px(r.nudge ?? 0)})`,
      [`--${name}-right`]: `calc(var(--${name}-left) + var(--${name}-w))`,
      [`--${name}-bottom`]: `calc(var(--${name}-top) + var(--${name}-h))`,
    }
  }

  // Todo se calcula en unidades del ancho de la sección (cqw), así las copias
  // del título dentro de cada zona coinciden con el original.
  const vars = {
    "--u": `calc(100cqw / ${DESIGN_W})`, // 1px de diseño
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
  } as CSSProperties

  return (
    <section
      className="relative h-svh w-full overflow-hidden [container-type:inline-size]"
      style={vars}
    >
      <h1
        ref={ref}
        aria-label="HAUL"
        className="absolute top-0 left-(--title-left) m-0 w-(--title-w) leading-none"
        style={{ color: INK }}
      >
        {box && font && <Title box={box} font={font} />}
      </h1>

      <Layer
        left="var(--a-left)"
        top="var(--a-top)"
        width="var(--a-w)"
        height="var(--a-h)"
        bg={A.bg}
        ink={A.ink}
        box={box}
        font={font}
      />
      <Layer
        left="var(--b-left)"
        top="var(--b-top)"
        width="var(--b-w)"
        height="var(--b-h)"
        bg={B.bg}
        ink={B.ink}
        box={box}
        font={font}
      />
      <Layer
        left="var(--ab-left)"
        top="var(--ab-top)"
        width="var(--ab-w)"
        height="var(--ab-h)"
        bg={AB.bg}
        ink={AB.ink}
        box={box}
        font={font}
      />
    </section>
  )
}
