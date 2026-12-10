// Script en línea que se ejecuta mientras el navegador lee el HTML, antes del primer
// pintado (ver node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md).
// En el cliente se marca como text/plain para que React no avise ni lo vuelva a ejecutar.
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
