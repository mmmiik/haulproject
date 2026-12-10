// Comprueba lo que audita Is Agentic (y algo de SEO) contra una URL.
//   npm run verify:agentic                          → http://localhost:3000
//   npm run verify:agentic -- https://haulproject.vercel.app
// Sale con código 1 si algo falla.
const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "")
let failed = 0

const get = (path, accept) =>
  fetch(BASE + path, { headers: { Accept: accept }, redirect: "follow" }).then(async (r) => ({
    status: r.status,
    type: r.headers.get("content-type") ?? "",
    vary: (r.headers.get("vary") ?? "").toLowerCase(),
    varies: (h) => (r.headers.get("vary") ?? "").toLowerCase().split(",").map((v) => v.trim()).includes(h),
    body: await r.text(),
  }))

function check(name, ok, detail = "") {
  console.log(`${ok ? "✔" : "✘"} ${name}${detail ? `  (${detail})` : ""}`)
  if (!ok) failed++
}

const textOf = (html) =>
  html
    .replace(/<(script|style|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()

const home = await get("/", "text/html")
check("Home HTML responde 200", home.status === 200, String(home.status))
check("Home HTML es text/html", home.type.includes("text/html"), home.type)
// Recomendable, no obligatorio (Next fija su propio Vary en páginas estáticas).
console.log(`${home.varies("accept") ? "✔" : "⚠"} Home HTML lleva Vary: Accept (opcional)  (${home.vary})`)
check("Home tiene un <h1>", /<h1[\s>]/i.test(home.body))
const chars = textOf(home.body).length
check("Home: ≥ 500 caracteres de texto sin JS", chars >= 500, `${chars}`)
check("Home tiene JSON-LD", home.body.includes('type="application/ld+json"'))
check("Home tiene canonical", /<link rel="canonical"/.test(home.body))
check("Home declara idioma", /<html[^>]*\slang="es"/.test(home.body))
check("Home tiene Open Graph", home.body.includes('property="og:title"'))

const md = await get("/", "text/markdown")
check("Home Markdown responde 200", md.status === 200, String(md.status))
check("Home Markdown es text/markdown", md.type.startsWith("text/markdown"), md.type)
check("Home Markdown lleva Vary: Accept", md.varies("accept"), md.vary)
check("Home Markdown no está vacía", md.body.trim().length > 100, `${md.body.length}`)

const probe = "/__comprobacion-404-" + Date.now()
const nf = await get(probe, "text/html")
check("404 HTML devuelve estado 404", nf.status === 404, String(nf.status))
const nfmd = await get(probe, "text/markdown")
check("404 Markdown devuelve estado 404", nfmd.status === 404, String(nfmd.status))
check("404 Markdown es text/markdown", nfmd.type.startsWith("text/markdown"), nfmd.type)
check(
  "404 Markdown explica el error y enlaza",
  nfmd.body.length >= 20 && /llms\.txt|sitemap\.xml/.test(nfmd.body),
)

for (const [path, type] of [
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "xml"],
  ["/llms.txt", "text/plain"],
]) {
  const r = await get(path, "*/*")
  check(`${path} responde 200 (${type})`, r.status === 200 && r.type.includes(type), `${r.status} ${r.type}`)
}

// Páginas de confianza (sobre Haul, contacto, privacidad).
for (const path of ["/about", "/contact", "/privacy"]) {
  const h = await get(path, "text/html")
  const n = textOf(h.body).length
  check(`${path} responde 200 con ≥ 500 caracteres sin JS`, h.status === 200 && n >= 500, `${h.status}, ${n}`)
  const m = await get(path, "text/markdown")
  check(`${path} en Markdown`, m.status === 200 && m.type.startsWith("text/markdown"), `${m.status} ${m.type}`)
}
const llms = await get("/llms.txt", "*/*")
check("llms.txt incluye «Cuándo usar»", /cuándo usar/i.test(llms.body))
const sm = await get("/sitemap.xml", "*/*")
check("sitemap.xml lista las páginas", ["/about", "/contact", "/privacy"].every((p) => sm.body.includes(p)))
check("JSON-LD con contactPoint", home.body.includes('"contactPoint"'))

console.log(failed ? `\n${failed} comprobación(es) fallida(s)` : "\nTodo correcto")
process.exit(failed ? 1 : 0)
