# Registro de cambios (para revertir con seguridad)

Cada bloque de trabajo es **un commit**. Para deshacer uno entero basta con `git revert`;
abajo se detalla también cómo deshacer piezas sueltas y qué depende de qué.

Historial (del más reciente al más antiguo):

| Commit | Mensaje | Qué es |
|---|---|---|
| *(posterior)* | `Revert "Landing para la entrega…"` | **sección 0**: deshace `cc50bf1` |
| `cc50bf1` | `Landing para la entrega: SEO, agentes, propuesta de valor y CTA` | sección 1 (**revertido**) |
| `06fb5b3` | Paso 8 (móvil, accesibilidad, CLS) y documento de contexto | sección 2 |
| `c8facb7` | Intro animada, navbar sticky y escena de scroll | sección 3 |
| `f367de9` | Diseño (sketch) inicial de la primera pantalla | del autor |

---

## 0. Rollback de la landing (deshace `cc50bf1`)

**Motivo:** el autor decidió que la entrega es **solo la home**; el proyecto completo será
muy extenso y las secciones se diseñarán más adelante. Se vuelve al estado de `06fb5b3`
(intro de ~5 s, navbar con enlaces de relleno, `next-themes`, sección vacía de 420svh,
`<h1>` = HAUL en el Hero). Se conservan `docs/` y la carpeta `entrega/` ignorada en git.

**Recuperar la landing entera:** `git revert <hash del revert>` (o `git cherry-pick cc50bf1`).
**Recuperar solo una pieza:** `git checkout cc50bf1 -- <archivo>` (tabla de la sección 1,
y ojo con las dependencias que se listan allí).

---

## 1. Landing para la entrega — `cc50bf1` (REVERTIDO)

**Motivo:** cumplir el enunciado "Proyecto · Landing page" (titular, propuesta de valor,
CTA, responsive, sin páginas vacías) y preparar PageSpeed 100 e Is Agentic 100.

### Revertir todo el bloque
```
git revert <hash>          # crea un commit que lo deshace (recomendado)
```
o, sin crear commit, volver los archivos al estado de `06fb5b3`:
```
git checkout 06fb5b3 -- app components lib docs public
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

## 2. Paso 8 — `06fb5b3`
- `NavRule`: oculta hasta `html[data-hero-measured]` (sin CLS); apartados en papel sobre el rojo y en tinta al quedarse pegada; en ≤720px solo logo + CTA.
- `Intro`: `[data-intro-inert]` inerte mientras corre.
- `docs/CONTEXTO.md` creado.

## 3. Intro, navbar y escena — `c8facb7`
Intro animada, Hero con capas `clip-path`, `NavRule` sticky, `Scene` (líneas, telón,
forma roja, corte), `SmoothScroll` (réplica de Lenis), metadatos SEO, `robots.ts`,
logos en `lib/img/logo`. Detalle en `docs/CONTEXTO.md`.
