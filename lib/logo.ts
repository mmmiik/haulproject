// Logo de Haul: fuente única para la intro y el resto de la web.
// Los archivos viven en lib/img/logo; aquí solo se re-exportan y se describe su geometría.
import markColor from "@/lib/img/logo/mark-color.svg"
import markInk from "@/lib/img/logo/mark-ink.svg"
import markPaper from "@/lib/img/logo/mark-paper.svg"

export const logo = { markColor, markInk, markPaper }

// Geometría (igual que mark-color.svg, viewBox 0 0 400 400 → u = 100).
// Dos cuadrados iguales de lado 3u: el oscuro en (0,0) y el claro desplazado (u,u).
// El cruce (rojo) es la intersección: 2u × 2u en (u,u). Caja total: 4u × 4u.
export const LOGO_UNITS = 4
export const LOGO_GEOMETRY = {
  ink: { x: 0, y: 0, w: 3, h: 3 },
  paper: { x: 1, y: 1, w: 3, h: 3 },
  cross: { x: 1, y: 1, w: 2, h: 2 },
} as const
