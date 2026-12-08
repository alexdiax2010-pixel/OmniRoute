"use client";

import { useActionState } from "react";
import type { EstadoCatalogo } from "@/lib/catalogo/acciones";
import s from "./catalogo.module.css";

type Props = {
  accion: (prev: EstadoCatalogo, f: FormData) => Promise<EstadoCatalogo>;
  id: string;
  prospectoId?: string;
  texto: string;
  peligro?: boolean;
  confirmar?: string;
};

/** Botón de una sola acción (ocultar/mostrar, eliminar) con mensaje de resultado. */
export function BotonAccion({ accion, id, prospectoId, texto, peligro, confirmar }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, null);
  return (
    <form
      action={enviar}
      onSubmit={(e) => {
        if (confirmar && !window.confirm(confirmar)) e.preventDefault();
      }}
      className={s.acciones}
    >
      <input type="hidden" name="id" value={id} />
      {prospectoId && <input type="hidden" name="prospecto" value={prospectoId} />}
      <button type="submit" className={peligro ? s.btnPeligro : s.btnSec} disabled={pendiente}>
        {pendiente ? "…" : texto}
      </button>
      {estado && !estado.ok && (
        <span aria-live="polite" className={s.error}>
          {estado.mensaje}
        </span>
      )}
    </form>
  );
}
