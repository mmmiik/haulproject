"use server"

export type SubscribeState = { status: "idle" | "ok" | "error"; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Suscripción a la edición semanal.
// PENDIENTE: guardar el correo (base de datos o servicio de newsletter). Ahora solo
// valida en el servidor y responde; no almacena nada.
export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const email = String(formData.get("email") ?? "").trim()
  if (!EMAIL.test(email)) {
    return { status: "error", message: "Escribe un correo válido, por ejemplo nombre@correo.com." }
  }
  return { status: "ok", message: "Listo. Recibirás la próxima edición en " + email + "." }
}
