# Haul — contexto del proyecto

Documento de traspaso para retomar el trabajo en otra sesión (persona o IA).

> **Para retomar en otro equipo:** `git pull`, `npm install`, `npm run dev`, y pedir a
> Claude: *"Lee `docs/CONTEXTO.md` y `docs/CAMBIOS.md` y continúa donde lo dejamos."*
> `docs/CAMBIOS.md` explica cada commit y cómo revertirlo por partes.
Última actualización: 10-12-2026.

> **Fuentes:** esto se ha reconstruido a partir del código, de los prompts de trabajo
> del autor y de las conversaciones de desarrollo. Los documentos del proyecto en
> Google Drive **no se han podido leer** (no había conector). Lo marcado como
> *(sin confirmar)* conviene contrastarlo con esos documentos.

## Qué es Haul

- **Haul** es una publicación web en **ediciones semanales**: cada edición presenta una
  selección de **diez objetos** ("los diez objetos de la semana"). Proyecto final de
  DAW2.
- Lema de trabajo en la web: **"For people in search of variety."**
- Edición actual en la navbar: **"Edición Nº 1"**.
- Apartados de la navbar (**de relleno**, sin páginas detrás): Objetos¹⁰, Ediciones,
  Archivo, Sobre Haul, Suscríbete.
- Público, modelo de negocio, origen de los objetos (afiliación, tienda, curaduría…) y
  fuente de datos: *(sin confirmar — ver Drive)*.

## Entrega actual: "Proyecto · Landing page" (enunciado del profesor)

Primera fase: **landing pública** (no la app completa). Requisitos:

- **Contenido mínimo:** identidad visual y nombre; cabecera y navegación; hero; **titular
  principal**; **propuesta de valor**; **CTA**; recursos gráficos propios; adaptación a
  **móvil, tablet y escritorio**. No se aceptan páginas vacías, plantillas genéricas ni
  versiones simplificadas para sacar mejor nota en los tests.
- **Despliegue público en Vercel** (lo hace el autor).
- **Google PageSpeed Insights:** 100/100/100/100 (Performance, Accessibility, Best
  Practices, SEO) **en móvil y en escritorio**.
- **Is Agentic** (is-agentic.com): 100/100. Puntúa sobre todo (80 pts "Essential"):
  contenido renderizado en servidor, comportamiento HTTP correcto, estructura clara del
  documento, errores recuperables (404), controles usables, metadatos de identidad
  (canonical, idioma, Open Graph). Lo "Recommended" (API, OAuth, MCP, comercio…) solo
  cuenta si existe; no hay que inventarlo.
- **Entrega:** PDF de 6 páginas `landing-audit-apellido-nombre.pdf` (identificación + URL
  Vercel + fecha; capturas desktop y móvil; PSI desktop; PSI móvil; Is Agentic). Las
  capturas las hace el autor.

## Objetivos no negociables

- **Lighthouse 100** en todo (Rendimiento, Accesibilidad, Buenas prácticas, SEO).
  Animar solo `transform`, `opacity` y `clip-path`; sin librerías pesadas; sin CLS.
- Estética de **estudio de arquitectura**: líneas finísimas sobre rejilla de 12 columnas,
  ritmo constante, textos con máscara de línea. Referencia de estilo: santalarch.com
  (**solo inspiración, nunca copiar** animaciones ni secuencias).
- Movimiento **"vectorial"**: trayectorias rectas, sin arcos, giros gratuitos ni
  rebotes. Nada que "parezca hecho por IA" (wipes genéricos, velos que se abren por la
  mitad, etc.).

## Stack

- **Next.js 16.4.6** (App Router, Turbopack). Tiene cambios incompatibles con versiones
  anteriores: leer `node_modules/next/dist/docs/` antes de usar una API (ver `AGENTS.md`).
- React 19.3, TypeScript, Tailwind CSS 4, shadcn (instalado, apenas usado).
- Fuente única: **Inter** variable vía `next/font` (pesos 300–900 del mismo archivo).
- Sin librerías de animación. **No instalar librerías sin preguntar al autor.**

## Sistema visual

| Token (`app/globals.css`) | Valor | Uso |
|---|---|---|
| `--haul-ink` | `#1a1a1a` | tinta |
| `--haul-paper` | `#f7f7f5` | papel |
| `--haul-red` | `#e10600` | rojo (cruce del logo, geometría) |
| `--haul-bg` | `#e9e9e6` | fondo |
| `--line` / `--line-strong` | tinta al 8 % / 25 % | líneas finísimas |
| `--hair` | `1.5px` | grosor de las líneas finísimas |
| `--ease-out` | `cubic-bezier(.25,1,.5,1)` | curva general |
| `--t-fast/base/slow` | .3 / .5 / .8 s | duraciones |

**Logo** (`lib/logo.ts`, archivos en `lib/img/logo/`, generados por
`lib/img/scripts/build-brand.mjs`): dos cuadrados iguales de lado 3u, el oscuro en
(0,0) y el claro desplazado (u,u); el cruce, rojo, es 2u×2u. Caja total 4u.

## Arquitectura (qué hace cada pieza)

`app/page.tsx` monta, en orden: `SmoothScroll`, `Intro`, y dentro de `[data-intro-inert]`:
`NavRule` (`<header>`), `<main>` con el `Hero` (en `[data-hero-pin]`), un espaciador
`[data-scene-spacer]` (alto calculado por `Scene`), `Scene` (capa absoluta en coordenadas
de página) y `Landing` (propuesta de valor `#que-es` y suscripción `#suscribete`), y
`Footer` (`#contacto`). JSON-LD `Organization` + `WebSite` al final.

**SEO / agentes:** `lib/site.ts` (URL, nombre, lema, descripción) alimenta metadatos,
`app/robots.ts`, `app/sitemap.ts` y el JSON-LD. `app/not-found.tsx` (404 propia),
`public/llms.txt`. Sin `next-themes` (solo modo claro). **h1 = el manifiesto** ("For people
in search of variety.", `#manifiesto`, en `Scene`); el Hero es la marca.
El formulario de suscripción (`app/actions.ts`, Server Action) **valida pero no guarda**.

### Intro (`components/intro/`)
Pantalla completa antes del home, una vez por sesión (`sessionStorage`), nunca con
`prefers-reduced-motion`. **No se puede saltar** salvo atajo oculto: **barra espaciadora**
(no se muestra). Tecla **R** reinicia (solo en desarrollo). Va en el HTML del servidor
y un script en línea la oculta antes del primer pintado si no toca mostrarla.

| Fase | Tiempo aprox. |
|---|---|
| Líneas finísimas se dibujan (escalonadas) | 0 – 1,3 s |
| Contorno de la rejilla 2×5 | 0,4 – 1,2 s |
| Frase "Reuniendo los diez objetos de esta semana" + contador | entra a 0,6 – 0,8 s |
| Relleno de las 10 celdas (progreso real: fuentes + mínimo 2,4 s, suavizado) | 0,9 – 3,3 s |
| Plegado de las celdas al logo (en línea recta) | 3,45 – 4,25 s |
| Logo a la vista | 4,25 – 4,4 s |
| Las 3 piezas del logo crecen hasta los rectángulos del Hero | 4,4 – 5,05 s |
| **Total** | **≈ 5,1 s** → acortada a **≈ 2,3 s** para PageSpeed (ver constantes) |

Constantes al principio de `Intro.tsx` (`FILL_START`, `MIN_FILL`, `FOLD`, `EXPAND`…).
La salida anima **las capas del propio Hero** (clip-path), no una copia.

### Hero (`components/Hero.tsx`)
"H A U L" en SVG (Inter 900) medido con canvas para tocar los bordes; texto real en
`<h1>` (sr-only) para SEO. Rectángulos: A claro, B oscuro, AB rojo (cruce), cada uno
una capa a toda la sección recortada con `clip-path` y con una copia del título en
otro color (así las letras se recolorean sobre cada rectángulo). Publica en `:root`:
`--hero-title-ratio`, `--hero-h-mid`, `--hero-v0..3` (bordes de letra) y
`html[data-hero-measured]` + evento `haul:hero-measured`.

**Contrato de atributos** (otros componentes dependen de ellos):
`[data-hero-title]`, `[data-hero="a|b|ab"]` (cajas de medida en reposo),
`[data-layer="a|b|ab"]` (capas), `[data-erase]` (envoltorio que la escena recorta),
`[data-hero-pin]`, `[data-nav-sentinel]`, `[data-intro-inert]`, `#haul-intro`.

### Líneas de fondo (`components/intro/HairlineGrid.tsx`)
Cuadran con las letras: verticales en H izq., H der., U izq., L der.; horizontales en la
mitad de la H y en la base. En el Hero se omiten las de fuera (las dibuja `Scene`).

### Navbar (`components/NavRule.tsx`)
Línea gruesa (3 px) bajo HAUL, de borde a borde, `position: sticky`. Al llegar arriba se
abre desde el centro una línea finísima; el hueco entre ambas es la navbar
(transparente). Elementos colocados por columnas de la rejilla, evitando la franja del
rectángulo oscuro. En móvil (≤720px) solo logo + "Suscríbete".

### Escena de scroll (`components/Scene.tsx`)
1. **Pausa A** (½ pantalla): la portada queda fija; la línea derecha (borde der. de la L,
   infinita, pivote arriba) se inclina hasta 34° y **borra** los rectángulos a su
   derecha; los rectángulos **suben** (×1,2); la navbar sube y **borra "HAUL"** a su paso.
2. La línea izquierda (borde izq. de la H, infinita) corre a la derecha como un
   **telón** y destapa "For people / in search / of variety." (grotesca grande, peso
   450, alineada a la derecha contra la línea).
3. Bajo el cruce, una **forma roja infinita** (cuña entre las dos líneas); las letras
   que pisa pasan a papel.
4. **Pausa B** (1,5 pantallas, escena fija): la línea derecha sigue inclinándose sobre el
   cruce; aparece una **línea de corte** horizontal que sube y borra forma y frase.

### Scroll suave (`components/SmoothScroll.tsx`)
Réplica sin librería del modo `duration` de **Lenis** que usa santalarch.com
(`duration 1.8`, `wheelMultiplier 0.65`, easeOutExpo). Solo rueda/trackpad; táctil,
teclado y barra nativos. Lanza `haul:scroll` justo tras mover la página para que
`Scene` dibuje en el mismo fotograma (evita tirones).

## Forma de trabajar con el autor

- Hablar en español. Hacer **solo** lo pedido y esperar confirmación.
- Dejar `npm run dev` en marcha y dar la URL; **no** hacer capturas.
- **No hacer commit ni push sin que lo pida.** El push lo hace **siempre el autor**.
- No instalar librerías sin preguntar. Si se propone algo distinto, decirlo antes.

## Pendiente

### Siguiente paso: los diez objetos
Decidir **dónde aparecen los 10 objetos de la edición** dentro del recorrido de scroll y
**cómo se les da protagonismo** con el lenguaje visual de la web. Puntos técnicos:

- **Dónde:** tras la escena de la frase, en lugar de la sección provisional
  (`<section aria-label="Contenido" className="h-[420svh]">` en `app/page.tsx`). Ajustar
  `PIN`/longitudes de `Scene.tsx` si cambia la altura.
- **Continuidad narrativa:** la intro ya presenta los objetos como 10 celdas (2×5) que se
  rellenan. Reutilizar esa rejilla (mismo `--cell`, mismo orden de `FILLS`) para que cada
  celda "sea" un objeto es la opción más coherente.
- **Vocabulario de revelado disponible** (todo con transform/opacity/clip-path):
  líneas finísimas que se dibujan (`scaleX/scaleY` desde el centro), telón ligado a una
  línea (clip-path inset siguiendo su x), máscaras de línea para texto, geometría roja
  que recolorea lo que pisa (copia del contenido dentro de un plano rojo recortado),
  pausas con la escena fija (translateY compensando el scroll, sincronizado con
  `haul:scroll`), líneas de corte que borran.
- **Rendimiento/SEO:** `next/image` con `sizes`, AVIF/WebP, `priority` solo en lo que
  sea LCP; lista semántica (`<ul>`/`<article>`); JSON-LD `ItemList` de `Product`; `alt`
  descriptivos. Origen de los datos (JSON local, CMS…) *(sin confirmar)*.

### Otros pendientes
- **Medir con Lighthouse** (`npm run build && npm start`, no en dev): LCP, CLS, TBT,
  Speed Index (la intro de ~5 s puede costar algo en Speed Index).
- **Escena en móvil:** en vertical el cruce cae dentro de la primera pantalla; revisar
  geometría (ángulo, tamaños) para pantallas estrechas. Composición del Hero en
  vertical (queda arriba y deja vacío abajo).
- **Suscripción:** conectar el formulario a un servicio real (ahora no guarda).
- **Navbar:** sin JS queda oculta (espera a la medida).
  En movimiento, los colores de los apartados pueden no contrastar en algún tramo.
- `NEXT_PUBLIC_SITE_URL` para canonical/Open Graph al desplegar; textos de metadatos
  en `app/layout.tsx` redactados provisionalmente.
- Pedido por el autor: "más movimiento y cosas por pantalla" en la portada.
