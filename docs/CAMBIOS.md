# Registro de cambios (para revertir con seguridad)

Cada bloque de trabajo es **un commit**. Para deshacer uno entero basta con `git revert`;
abajo se detalla también cómo deshacer piezas sueltas y qué depende de qué.

Historial (del más reciente al más antiguo):

| Commit | Mensaje | Qué es |
|---|---|---|
| *(siguiente)* | `Is Agentic: páginas sobre/contacto/privacidad, llms.txt, móvil compacto y CTA` | **sección Q** |
| `b151c64` | `PageSpeed 100 e Is Agentic: CSS en línea, navegadores modernos, Markdown para agentes` | **sección P** |
| `e150a30` | `Móvil: rectángulos a pantalla completa, escena sin pausas en táctil, URL en Vercel` | **sección M** |
| `acb3da7` | `Revert "Landing para la entrega…"` | **sección 0**: deshace `5cc35f2` |
| `5cc35f2` | `Landing para la entrega: SEO, agentes, propuesta de valor y CTA` | sección 1 (**revertido**) |
| `b0ffaa4` | Paso 8 (móvil, accesibilidad, CLS) y documento de contexto | sección 2 |
| `4c80e5c` | Intro animada, navbar sticky y escena de scroll | sección 3 |
| `f367de9` | Diseño (sketch) inicial de la primera pantalla | del autor |

---

## Q. Is Agentic 95 → 100, móvil compacto y CTA

Resultado previo: PageSpeed 100 en todo; Is Agentic 95 (fallaban puntos "Recomendados").

| Archivo | Cambio | Antes / cómo deshacer |
|---|---|---|
| `lib/pages.ts` (nuevo) | Textos de `/about`, `/contact`, `/privacy` (≥ 500 caracteres cada una) y su versión Markdown. | Borrar. |
| `components/TextPage.tsx`, `components/textPage.module.css` (nuevos) | Plantilla de esas páginas (cabecera con logo y línea gruesa, rejilla de 12). | Borrar. |
| `app/about`, `app/contact`, `app/privacy` (nuevos) | Rutas de las páginas. | Borrar las carpetas. |
| `proxy.ts` | Solo se ejecuta si la petición acepta Markdown (matcher con `has: accept`); sirve también las páginas de texto en Markdown. | Matcher sin `has` y `Vary` en el HTML de `/`. |
| `app/sitemap.ts` | Incluye las tres páginas. | Solo `/`. |
| `public/llms.txt` | Secciones «Cuándo usar Haul» y «Cómo consultarlo»; enlaces a las páginas. | Versión corta. |
| `app/page.tsx` | JSON-LD: `contactPoint` con la URL de `/contact`; enlaces a las páginas dentro del texto oculto "Sobre Haul". | Sin `contactPoint` ni enlaces. |
| `components/navRule.module.css` | `.cta` con `position: absolute` ("Suscríbete" salía cortado a la izquierda porque `.link` le ponía `relative`). | Sin esa línea. |
| `components/Hero.tsx` | `--uy` limitado a `1,8 × --u`: en móvil los rectángulos ya no ocupan toda la altura. | `max(var(--u), calc(100svh / 1080 * 0.82))`. |
| `scripts/verify-agentic.mjs` | Comprueba también las páginas, `llms.txt`, el sitemap y el `contactPoint`. | — |

**Pendiente (necesita datos reales del autor):** correo de contacto y dirección
(`PostalAddress`) para el JSON-LD `Organization` y la página `/contact`. "Brand name
discoverability" depende de que Google indexe el sitio; no se arregla con código.

---

## P. PageSpeed 100 e Is Agentic (sin cambios visuales)

Motivo: PageSpeed daba 99 en Rendimiento (CSS que bloquea, JS antiguo, JS sin usar) e
Is Agentic 53/100. Revertir entero: `git revert <hash>`. Por partes:

| Archivo | Cambio | Antes / cómo deshacer |
|---|---|---|
| `next.config.ts` | `experimental.inlineCss: true` (CSS dentro del HTML); `headers()` con `Vary: Accept` en `/`. | Config vacía `{}`. |
| `package.json` | `browserslist: chrome 120, edge 120, firefox 121, safari 17.2` (menos JS transpilado); script `verify:agentic`. | Sin `browserslist` (Next usa chrome/edge/firefox 111, safari 16.4). |
| `app/layout.tsx` | Sin `ThemeProvider` (next-themes, modo oscuro con tecla D) ni `suppressHydrationWarning`; `colorScheme: "light"`; `keywords`; `SITE_URL` desde `lib/site.ts`. | Volver a envolver `children` en `<ThemeProvider>` (`components/theme-provider.tsx` sigue existiendo). |
| `lib/site.ts` (nuevo) | URL, nombre, lema, descripción, keywords, texto "Sobre Haul", Markdown de home y de 404. | Borrar (y quitar sus imports). |
| `proxy.ts` (nuevo) | `Accept: text/markdown` → home en Markdown (`/`) o 404 en Markdown (otras rutas), con `Content-Type: text/markdown` y `Vary: Accept`. HTML igual que siempre. | Borrar. |
| `app/sitemap.ts`, `public/llms.txt` (nuevos) | `/sitemap.xml` y resumen para agentes. | Borrar. |
| `app/robots.ts` | Añade `sitemap`. | Solo `rules`. |
| `app/page.tsx` | JSON-LD `Organization` + `WebSite`; la sección de 420svh lleva dentro un texto "Sobre Haul" **oculto a la vista** (`sr-only`, h2 + 3 párrafos) para lectores de pantalla y agentes. | `<section aria-label="Contenido" className="h-[420svh]" />` vacía, sin JSON-LD. |
| `components/Hero.tsx` | Texto oculto del `h1`: "Haul: diez objetos cada semana". | "HAUL". |
| `scripts/verify-agentic.mjs` (nuevo) | Comprueba todo lo anterior: `npm run verify:agentic -- https://haulproject.vercel.app`. | Borrar. |

Nota: Next fija su propio `Vary` en páginas estáticas, así que el HTML de `/` puede no
llevar `Vary: Accept` (la respuesta Markdown sí). Is Agentic lo exige en la de Markdown.

---

## M. Arreglos de móvil (commit posterior a `acb3da7`)

Revertir entero: `git revert <hash>`. Por partes:

| Archivo | Cambio | Antes |
|---|---|---|
| `components/Hero.tsx` | Nueva unidad vertical `--uy = max(--u, 100svh/1080 × 0.82)` y helper `py()`: alturas (`--a-h`, `--b-h`) y `nudge` usan `py`. En escritorio apaisado `--uy = --u` (idéntico); en vertical los rectángulos llenan la pantalla. | Alturas y `nudge` con `px()` (solo ancho): en móvil la composición ocupaba la franja superior. |
| `components/Scene.tsx` | Ángulo final adaptativo `angF` (`tanF = min(tan 34°, (xR − xL1) / (1,05·vh))`) para que el cruce caiga bajo la portada; en táctil (`pointer: coarse`) no hay pausas fijas (`pinnedA = 0`, `pinned = 0`) ni borrado de HAUL por la navbar: todo avanza con el scroll. | Ángulo fijo 34° (en móvil la frase caía sobre el Hero); pausas también en táctil (temblaban). |
| `components/scene.module.css` | Frase mínimo 36px. | 48px. |
| `app/layout.tsx` | `SITE_URL` usa `VERCEL_PROJECT_PRODUCTION_URL` si no hay `NEXT_PUBLIC_SITE_URL`. | Caía en `http://localhost:3000` en Vercel (canonical y Open Graph mal). |

---

## 0. Rollback de la landing (deshace `5cc35f2`)

**Motivo:** el autor decidió que la entrega es **solo la home**; el proyecto completo será
muy extenso y las secciones se diseñarán más adelante. Se vuelve al estado de `b0ffaa4`
(intro de ~5 s, navbar con enlaces de relleno, `next-themes`, sección vacía de 420svh,
`<h1>` = HAUL en el Hero). Se conservan `docs/` y la carpeta `entrega/` ignorada en git.

**Recuperar la landing entera:** `git revert <hash del revert>` (o `git cherry-pick 5cc35f2`).
**Recuperar solo una pieza:** `git checkout 5cc35f2 -- <archivo>` (tabla de la sección 1,
y ojo con las dependencias que se listan allí).

---

## 1. Landing para la entrega — `5cc35f2` (REVERTIDO)

**Motivo:** cumplir el enunciado "Proyecto · Landing page" (titular, propuesta de valor,
CTA, responsive, sin páginas vacías) y preparar PageSpeed 100 e Is Agentic 100.

### Revertir todo el bloque
```
git revert <hash>          # crea un commit que lo deshace (recomendado)
```
o, sin crear commit, volver los archivos al estado de `b0ffaa4`:
```
git checkout b0ffaa4 -- app components lib docs public
git clean -n -- app components lib public    # revisa la lista y luego:
git clean -f -- app/actions.ts app/not-found.tsx app/sitemap.ts components/Landing.tsx components/Reveal.tsx components/Subscribe.tsx components/landing.module.css lib/site.ts public/llms.txt
```

### Archivos nuevos (borrarlos deshace su parte)
| Archivo | Qué hace |
|---|---|
| `lib/site.ts` | URL, nombre, lema y descripción del sitio (una sola fuente). |
| `app/sitemap.ts` | Genera `/sitemap.xml`. |
| `app/not-found.tsx` | Página 404 propia (estado 404 + enlace a la portada). |
| `app/actions.ts` | Server Action `subscribe`: valida el correo. **No guarda nada.** |
| `components/Subscribe.tsx` | Formulario de suscripción (`useActionState`). |
| `components/Reveal.tsx` | Marca `data-in` al entrar en pantalla (animaciones CSS). |
| `components/Landing.tsx` | Secciones `#que-es` (propuesta de valor) y `#suscribete` (CTA), y `Footer` (`#contacto`). |
| `components/landing.module.css` | Estilos y animaciones de esas secciones. |
| `public/llms.txt` | Descripción del sitio para agentes de IA. |

### Archivos modificados (valores anteriores para revertir a mano)
| Archivo | Cambio | Antes |
|---|---|---|
| `app/layout.tsx` | Metadatos desde `lib/site.ts`; título "Haul — For people in search of variety."; `colorScheme: "light"`; **quitado `ThemeProvider` (next-themes)** y `suppressHydrationWarning` del `<html>`. | Título "Haul — diez objetos cada semana", `SITE_URL` local, `<ThemeProvider>` envolviendo `children` (tecla D cambiaba tema). |
| `app/robots.ts` | Añade `sitemap` y `host`. | Solo `rules`. |
| `app/page.tsx` | Estructura `<div.page>` → `[data-intro-inert]` → `NavRule` (`<header>`) + `<main>` (Hero, espaciador `[data-scene-spacer]`, `Scene`, `Landing`) + `Footer`; JSON-LD. | `<main.page>` con Hero, `<section aria-label="Contenido" className="h-[420svh]">` vacía y `Scene`. |
| `app/page.module.css` | Clase `.spacer` (300svh por defecto; `Scene` fija el alto real). | No existía. |
| `components/NavRule.tsx` | El contenedor es `<header>`; enlaces: Manifiesto `#manifiesto` (col 4), Qué es Haul `#que-es` (col 5), Contacto `#contacto` (col 6); logo con `<Link href="/">`. | `<div>`; enlaces de relleno Objetos¹⁰ `#objetos`, Ediciones `#ediciones`, Archivo `#archivo`, Sobre Haul `#sobre` (cols 4–7); logo `<a href="#">`. |
| `components/Hero.tsx` | El título deja de ser `<h1>`: ahora `<div data-hero-title>` con `<p className="sr-only">Haul</p>`; `ref` pasa a `HTMLDivElement`. | `<h1 data-hero-title>` con `<span className="sr-only">HAUL</span>`. |
| `components/Scene.tsx` | La frase es el **`<h1 id="manifiesto">`** (con `sr-only` "Haul: "); calcula el alto del espaciador; `pinStart` nunca negativo; con `prefers-reduced-motion` la escena es estática (`still`). | `<p>` para la frase; sin espaciador; `pinStart` podía ser negativo; animada siempre. |
| `components/scene.module.css` | Frase: mínimo 36px. | `clamp(48px, 8.4vw, 200px)`. |
| `components/intro/Intro.tsx` | **Intro ≈ 2,3 s:** `FILL_START 400`, `MIN_FILL 750`, `SMOOTH 90`, `FOLD_DELAY 60`, `FOLD 450`, `LOGO_HOLD 100`, `EXPAND 420`; frase de carga `delay 200`, contador `delay 250`. | **≈ 5,1 s:** `FILL_START 900`, `MIN_FILL 2400`, `SMOOTH 160`, `FOLD_DELAY 150`, `FOLD 800`, `LOGO_HOLD 150`, `EXPAND 650`; frase `delay 600`, contador `delay 800`. |
| `components/intro/intro.module.css` | Líneas: `--stagger 40ms`, duración `600ms`; contorno de celdas `delay calc(120ms + var(--i) * 25ms)`. | `--stagger 70ms`, `var(--t-slow)` (0,8 s), `calc(400ms + var(--i) * 45ms)`. |
| `docs/CONTEXTO.md` | Arquitectura y pendientes actualizados. | — |

### Dependencias (si se revierte solo una parte)
- **Encabezados:** `Hero.tsx` (ya sin h1) y `Scene.tsx` (h1) van juntos. Revertir solo uno deja la página **sin h1 o con dos**.
- **Navbar ↔ secciones:** los enlaces de `NavRule.tsx` apuntan a `#manifiesto` (Scene), `#que-es` / `#suscribete` (Landing) y `#contacto` (Footer). Si se quita `Landing`, hay que volver a los enlaces anteriores o dejarán de funcionar.
- **Espaciador:** `Scene.tsx` busca `[data-scene-spacer]` (en `page.tsx`). Si se vuelve a la sección de 420svh, `Scene` simplemente no ajusta nada (no rompe).
- **`lib/site.ts`** lo usan `layout.tsx`, `robots.ts`, `sitemap.ts` y `page.tsx`.
- **Modo oscuro:** para recuperarlo, volver a envolver `children` en `<ThemeProvider>` (`components/theme-provider.tsx` sigue existiendo) y añadir `suppressHydrationWarning` al `<html>`.

---

## 2. Paso 8 — `b0ffaa4`
- `NavRule`: oculta hasta `html[data-hero-measured]` (sin CLS); apartados en papel sobre el rojo y en tinta al quedarse pegada; en ≤720px solo logo + CTA.
- `Intro`: `[data-intro-inert]` inerte mientras corre.
- `docs/CONTEXTO.md` creado.

## 3. Intro, navbar y escena — `4c80e5c`
Intro animada, Hero con capas `clip-path`, `NavRule` sticky, `Scene` (líneas, telón,
forma roja, corte), `SmoothScroll` (réplica de Lenis), metadatos SEO, `robots.ts`,
logos en `lib/img/logo`. Detalle en `docs/CONTEXTO.md`.
