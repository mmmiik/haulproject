"use client"

import { useActionState } from "react"
import { subscribe, type SubscribeState } from "@/app/actions"
import styles from "./landing.module.css"

const initial: SubscribeState = { status: "idle", message: "" }

// Formulario de suscripción (Server Action). Funciona también sin JavaScript.
export default function Subscribe() {
  const [state, action, pending] = useActionState(subscribe, initial)

  return (
    <form action={action} className={styles.form} noValidate>
      <label htmlFor="email" className={styles.label}>
        Tu correo
      </label>
      <div className={styles.field}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="nombre@correo.com"
          aria-describedby="email-msg"
          aria-invalid={state.status === "error" || undefined}
          className={styles.input}
        />
        <button type="submit" className={styles.button} disabled={pending}>
          {pending ? "Enviando…" : "Suscribirme"}
        </button>
      </div>
      <p id="email-msg" role="status" className={styles.message} data-status={state.status}>
        {state.message}
      </p>
    </form>
  )
}
