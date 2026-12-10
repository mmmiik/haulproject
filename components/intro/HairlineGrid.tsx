import type { CSSProperties } from "react"

// Líneas de 1 px que CUADRAN con las letras de "H A U L".
// El Hero mide las letras y publica en :root:
//   --hero-v0…--hero-v3  bordes de letra, como fracción del ancho del título
//   --hero-title-ratio   alto / ancho del título
//   --hero-h-mid         mitad de la H, como fracción del alto del título
// Mientras no ha medido se usan valores aproximados.
// El título ocupa de la columna 1 a la 11 (de 12) y empieza arriba del todo.
const VERTICAL = [
  { v: 0, fallback: 0 }, // borde izquierdo de la H
  { v: 1, fallback: 0.21 }, // borde derecho de la H
  { v: 2, fallback: 0.56 }, // borde izquierdo de la U
  { v: 3, fallback: 1 }, // borde derecho de la L
]
const HORIZONTAL: { k: number | "hMid" }[] = [
  { k: "hMid" }, // mitad de la H (= borde superior del rectángulo oscuro)
  { k: 1 }, // base de las letras
]

const TH = "var(--th)"

// position: "fixed" en la intro (cubre la pantalla); "absolute" en el Hero,
// como fondo de la sección.
// omit: verticales que no se dibujan (índices v de VERTICAL).
type Props = {
  strong?: boolean
  className?: string
  position?: "fixed" | "absolute"
  omit?: number[]
}

export default function HairlineGrid({
  strong = false,
  className,
  position = "fixed",
  omit = [],
}: Props) {
  const color = strong ? "var(--line-strong)" : "var(--line)"
  let i = 0

  return (
    <div
      aria-hidden="true"
      className={className}
      style={
        {
          position,
          inset: 0,
          pointerEvents: "none",
          containerType: "size",
          // Altura de las letras: el título ocupa 10 de 12 columnas de ancho.
          "--th": "calc(100cqw * 10 / 12 * var(--hero-title-ratio, 0.2))",
        } as CSSProperties
      }
    >
      {VERTICAL.filter(({ v }) => !omit.includes(v)).map(({ v, fallback }) => (
        <div
          key={`v${v}`}
          data-line="v"
          style={
            {
              "--i": i++,
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `calc(100cqw / 12 + 100cqw * 10 / 12 * var(--hero-v${v}, ${fallback}) - ${v === 3 ? 1 : 0}px)`,
              width: "var(--hair)",
              background: color,
            } as CSSProperties
          }
        />
      ))}
      {HORIZONTAL.map(({ k }) => (
        <div
          key={`h${k}`}
          data-line="h"
          style={
            {
              "--i": i++,
              position: "absolute",
              left: 0,
              right: 0,
              top:
                k === "hMid"
                  ? `calc(${TH} * var(--hero-h-mid, 0.5))`
                  : `calc(${TH} * ${k})`,
              height: "var(--hair)",
              background: color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
