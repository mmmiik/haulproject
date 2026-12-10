// Páginas de confianza (sobre Haul, contacto, privacidad). Una sola fuente para el
// HTML (components/TextPage.tsx) y para su versión Markdown (proxy.ts).
import { SITE_NAME, SITE_URL } from "./site"

export type TextPageData = {
  path: string
  title: string
  description: string
  sections: { heading: string; paragraphs: string[] }[]
}

export const ABOUT_PAGE: TextPageData = {
  path: "/about",
  title: "Sobre Haul",
  description: "Qué es Haul, cómo funciona cada edición y en qué punto está el proyecto.",
  sections: [
    {
      heading: "Qué es",
      paragraphs: [
        "Haul es una edición semanal con una selección de diez objetos. Cada semana se publica una edición nueva con diez piezas de ámbitos distintos —diseño, cocina, tecnología, papelería o viaje— elegidas una a una para gente que busca variedad. Su lema lo resume: For people in search of variety.",
      ],
    },
    {
      heading: "Cómo funciona",
      paragraphs: [
        "Cada edición está numerada y reúne exactamente diez objetos. La portada presenta la edición en curso: una rejilla de diez celdas se rellena con la paleta de Haul y se pliega hasta formar el logo, dos cuadrados iguales superpuestos con un cruce rojo. Las ediciones anteriores se conservan en un archivo para poder volver a ellas.",
      ],
    },
    {
      heading: "Estado del proyecto",
      paragraphs: [
        "Haul se desarrolla como proyecto final del ciclo de Desarrollo de Aplicaciones Web (DAW). Esta es su primera versión pública, la Edición Nº 1: la portada del proyecto. El resto de secciones —el detalle de los objetos, el archivo de ediciones y la suscripción— se irán publicando en próximas versiones.",
      ],
    },
  ],
}

export const CONTACT_PAGE: TextPageData = {
  path: "/contact",
  title: "Contacto",
  description: "Cómo ponerse en contacto con Haul y qué tipo de mensajes atendemos.",
  sections: [
    {
      heading: "Escribir a Haul",
      paragraphs: [
        "Haul está en desarrollo y todavía no tiene un canal de contacto público. Cuando lo tenga, se publicará en esta página junto con el plazo habitual de respuesta.",
      ],
    },
    {
      heading: "Qué atendemos",
      paragraphs: [
        "Propuestas de objetos para futuras ediciones, correcciones sobre la información publicada, solicitudes relacionadas con la privacidad y consultas sobre el proyecto. Para cualquier cuestión sobre el tratamiento de datos, consulta también la página de privacidad, que explica qué información se recoge (prácticamente ninguna) y por qué.",
      ],
    },
    {
      heading: "Sobre el proyecto",
      paragraphs: [
        "Haul es un proyecto final del ciclo de Desarrollo de Aplicaciones Web. No es una tienda: no vende ni envía productos, y los objetos de cada edición se presentan con fines editoriales.",
      ],
    },
  ],
}

export const PRIVACY_PAGE: TextPageData = {
  path: "/privacy",
  title: "Privacidad",
  description: "Qué datos trata Haul (casi ninguno), dónde se guardan y durante cuánto tiempo.",
  sections: [
    {
      heading: "Resumen",
      paragraphs: [
        "Haul no tiene cuentas de usuario, formularios ni herramientas de analítica, y no usa cookies. No pedimos ni guardamos datos personales.",
      ],
    },
    {
      heading: "Lo que se guarda en tu navegador",
      paragraphs: [
        "Para no repetir la animación de entrada en cada visita, la web guarda una única marca (haul:intro-seen) en el almacenamiento de sesión del navegador (sessionStorage). No identifica a nadie, no sale de tu dispositivo y se borra sola al cerrar la pestaña.",
      ],
    },
    {
      heading: "Alojamiento",
      paragraphs: [
        "La web se aloja en Vercel. Como cualquier servidor, registra datos técnicos de las peticiones (dirección IP, navegador, fecha y página solicitada) para servir la web y protegerla frente a abusos; Haul no usa esos registros para ningún otro fin. Las fuentes tipográficas se sirven desde el propio dominio, sin peticiones a terceros.",
      ],
    },
    {
      heading: "Cambios",
      paragraphs: [
        "Si en el futuro se añaden funciones que traten datos personales —por ejemplo, una suscripción por correo—, esta página se actualizará antes de activarlas, explicando qué datos se recogen, para qué y cómo ejercer tus derechos.",
      ],
    },
  ],
}

export const TEXT_PAGES = [ABOUT_PAGE, CONTACT_PAGE, PRIVACY_PAGE]

export function pageMarkdown(page: TextPageData) {
  const body = page.sections
    .map((s) => `## ${s.heading}\n\n${s.paragraphs.join("\n\n")}`)
    .join("\n\n")
  return `# ${page.title} — ${SITE_NAME}\n\n${page.description}\n\n${body}\n\n---\n\n- Portada: ${SITE_URL}/\n- Resumen para agentes: ${SITE_URL}/llms.txt\n`
}
