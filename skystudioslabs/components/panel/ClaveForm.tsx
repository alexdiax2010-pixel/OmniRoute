"use client";

import { useActionState } from "react";
import { entrarTienda, type EstadoAcceso } from "@/lib/panel/acciones";
import s from "@/components/auth/LoginForm.module.css";

/** Entrar al panel de la tienda con usuario y contraseña. */
export function ClaveForm() {
  const [estado, enviar, pendiente] = useActionState<EstadoAcceso, FormData>(entrarTienda, null);
  return (
    <form action={enviar} className={s.form}>
      <label htmlFor="usuario" className={s.label}>
        Usuario
      </label>
      <input id="usuario" name="usuario" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={40} defaultValue={estado?.usuario ?? ""} key={estado?.usuario ?? ""} className={s.input} />
      <label htmlFor="clave" className={s.label}>
        Contraseña
      </label>
      <input id="clave" name="clave" type="password" autoComplete="current-password" required maxLength={128} className={s.input} />
      <button type="submit" className={s.btn} disabled={pendiente}>
        {pendiente ? "Entrando…" : "Entrar"}
      </button>
      <div aria-live="polite" className={s.msg}>
        {estado && <p className={estado.error ? s.error : undefined}>{estado.mensaje}</p>}
      </div>
    </form>
  );
}
