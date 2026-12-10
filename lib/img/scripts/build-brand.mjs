// Genera todos los formatos del logo de Haul a partir de UNA sola definición geométrica.
//   npm run brand
// Salida: public/brand/*  (SVG, PNG, ICO) — no editar a mano, se regenera.
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"
import sharp from "sharp"

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "brand")

// ── Paleta (misma que Hero.tsx / globals.css) ────────────────────────────────
export const INK = "#1a1a1a"
export const PAPER = "#f7f7f5"
export const RED = "#e10600"
export const BG = "#e9e9e6" // fondo de la web

// ── Geometría ────────────────────────────────────────────────────────────────
// Dos cuadrados IGUALES de lado S = 3u, desplazados u en x y en y.
// Lado oscuro arriba-izquierda, claro abajo-derecha. Cada uno sobresale u por
// dos lados; el cruce es un cuadrado de 2u centrado. Simetría de giro de 180°.
const U = 100
const S = 3 * U
const D = 1 * U
const SIZE = S + D // 400 → viewBox del logo
const VB = `0 0 ${SIZE} ${SIZE}`

const dark = { x: 0, y: 0 }
const light = { x: D, y: D }
const cross = { x: D, y: D, s: S - D }

const sq = (x, y, s, fill) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}"/>`

// Capas del logo a color (sin envoltorio <svg>).
const colorLayers = [
  sq(light.x, light.y, S, PAPER),
  sq(dark.x, dark.y, S, INK),
  sq(cross.x, cross.y, cross.s, RED),
].join("")

// Monocromo: los dos cuadrados como un único trazo con el cruce vaciado (evenodd).
const monoPath = (fill) =>
  `<path fill="${fill}" fill-rule="evenodd" d="M${dark.x} ${dark.y}h${S}v${S}h-${S}z M${light.x} ${light.y}h${S}v${S}h-${S}z"/>`

const svg = (inner, vb = VB, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${inner}</svg>\n`

// Logo centrado dentro de un lienzo cuadrado con relleno (para iconos de app).
const tile = (px, scale, bg, inner) => {
  const k = (px * scale) / SIZE
  const off = (px - SIZE * k) / 2
  return svg(
    `<rect width="${px}" height="${px}" fill="${bg}"/><g transform="translate(${off} ${off}) scale(${k})">${inner}</g>`,
    `0 0 ${px} ${px}`,
  )
}

// ── Ficheros SVG ─────────────────────────────────────────────────────────────
const svgs = {
  "mark-color.svg": svg(colorLayers, VB, ' role="img" aria-label="Haul"'),
  "mark-ink.svg": svg(monoPath(INK), VB, ' role="img" aria-label="Haul"'),
  "mark-paper.svg": svg(monoPath(PAPER), VB, ' role="img" aria-label="Haul"'),
  // currentColor: hereda el color del texto; solo funciona inline, no con <img>.
  "mark-current.svg": svg(monoPath("currentColor"), VB, ' role="img" aria-label="Haul"'),
  "app-icon.svg": tile(512, 0.62, BG, colorLayers),
}

// ── PNG / ICO ────────────────────────────────────────────────────────────────
const png = (svgText, px) => sharp(Buffer.from(svgText), { density: 384 }).resize(px, px).png().toBuffer()

// ICO con PNGs embebidos (válido en todos los navegadores modernos).
function ico(entries) {
  const head = Buffer.alloc(6)
  head.writeUInt16LE(0, 0)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(entries.length, 4)
  let offset = 6 + 16 * entries.length
  const dir = entries.map(({ px, buf }) => {
    const e = Buffer.alloc(16)
    e.writeUInt8(px >= 256 ? 0 : px, 0)
    e.writeUInt8(px >= 256 ? 0 : px, 1)
    e.writeUInt16LE(1, 4)
    e.writeUInt16LE(32, 6)
    e.writeUInt32LE(buf.length, 8)
    e.writeUInt32LE(offset, 12)
    offset += buf.length
    return e
  })
  return Buffer.concat([head, ...dir, ...entries.map((e) => e.buf)])
}

await mkdir(OUT, { recursive: true })

for (const [name, text] of Object.entries(svgs)) await writeFile(path.join(OUT, name), text)

// Logo suelto a color y monocromo, transparente.
for (const px of [128, 256, 512, 1024]) {
  await writeFile(path.join(OUT, `mark-color-${px}.png`), await png(svgs["mark-color.svg"], px))
}
await writeFile(path.join(OUT, "mark-ink-512.png"), await png(svgs["mark-ink.svg"], 512))
await writeFile(path.join(OUT, "mark-paper-512.png"), await png(svgs["mark-paper.svg"], 512))

// Iconos de app (con fondo, a sangre; el SO aplica su máscara).
for (const px of [180, 192, 512]) {
  await writeFile(path.join(OUT, `app-icon-${px}.png`), await png(svgs["app-icon.svg"], px))
}

// Favicon: más grande dentro del lienzo para que se lea a 16 px.
const favSvg = tile(512, 0.78, BG, colorLayers)
await writeFile(path.join(OUT, "favicon.svg"), favSvg)
const favs = await Promise.all([16, 32, 48].map(async (px) => ({ px, buf: await png(favSvg, px) })))
await writeFile(path.join(OUT, "favicon.ico"), ico(favs))

// Imagen para compartir (Open Graph / redes): 1200×630.
{
  const W = 1200, H = 630, k = 360 / SIZE
  const og = svg(
    `<rect width="${W}" height="${H}" fill="${BG}"/><g transform="translate(${(W - SIZE * k) / 2} ${(H - SIZE * k) / 2}) scale(${k})">${colorLayers}</g>`,
    `0 0 ${W} ${H}`,
  )
  await writeFile(path.join(OUT, "og-image.png"), await sharp(Buffer.from(og), { density: 192 }).resize(W, H).png().toBuffer())
}

console.log("Logo generado en", OUT)
