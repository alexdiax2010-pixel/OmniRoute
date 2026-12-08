"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { guardarProducto } from "@/lib/catalogo/acciones";
import { LINEAS, NOMBRE_LINEA, type Producto } from "@/lib/catalogo/tipos";
import s from "./catalogo.module.css";

const MAX_BYTES = 290 * 1024;
const MAX_LADO = 1400;

/**
 * Reduce la foto en el navegador (cualquier foto del teléfono) a WEBP ≤ 290 KB, para que el
 * servidor solo reciba archivos chicos. Si el navegador no puede, se envía el original y el
 * servidor la valida (máx. 300 KB).
 */
async function reducirFoto(archivo: File): Promise<File> {
  if (archivo.size <= MAX_BYTES && archivo.type === "image/webp") return archivo;
  try {
    const bmp = await createImageBitmap(archivo);
    let lado = MAX_LADO;
    for (let intento = 0; intento < 6; intento++) {
      const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * escala);
      canvas.height = Math.round(bmp.height * escala);
      canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      for (const calidad of [0.82, 0.72, 0.6]) {
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", calidad));
        if (blob && blob.type === "image/webp" && blob.size <= MAX_BYTES) {
          return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
        }
      }
      lado = Math.round(lado * 0.75);
    }
  } catch {
    // seguimos con el original
  }
  return archivo;
}

type Props = {
  producto?: Producto;
  fotoUrl?: string | null;
  /** Solo en el CRM: id del prospecto dueño del catálogo. */
  prospectoId?: string;
  marcas: string[];
};

export function FormProducto({ producto, fotoUrl, prospectoId, marcas }: Props) {
  const [estado, enviar, pendiente] = useActionState(guardarProducto, null);
  const form = useRef<HTMLFormElement>(null);
  const inputFoto = useRef<HTMLInputElement>(null);
  const [vista, setVista] = useState<string | null>(fotoUrl ?? null);
  const [procesando, setProcesando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const idLista = `marcas-${producto?.id ?? "nuevo"}`;

  useEffect(() => {
    if (estado?.ok && !producto) {
      form.current?.reset();
      setVista(null);
    }
  }, [estado, producto]);

  async function alElegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    setAviso(null);
    if (!original) return;
    setProcesando(true);
    const reducida = await reducirFoto(original);
    setProcesando(false);
    if (reducida.size > 300 * 1024) {
      setAviso("No pudimos reducir esta foto. Intenta con otra (JPG, PNG o WEBP).");
      e.target.value = "";
      return;
    }
    const dt = new DataTransfer();
    dt.items.add(reducida);
    e.target.files = dt.files;
    setVista(URL.createObjectURL(reducida));
  }

  return (
    <form ref={form} action={enviar} className={s.form}>
      {prospectoId && <input type="hidden" name="prospecto" value={prospectoId} />}
      {producto && <input type="hidden" name="id" value={producto.id} />}

      <div className={s.fotoCampo}>
        <div className={s.fotoVista} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {vista ? <img src={vista} alt="" /> : "Sin foto"}
        </div>
        <label className={s.campo}>
          <span>Foto del producto</span>
          <input ref={inputFoto} name="foto" type="file" accept="image/*" className={s.input} onChange={alElegirFoto} />
          <small>{procesando ? "Preparando foto…" : "Puedes usar cualquier foto del teléfono; la ajustamos automáticamente."}</small>
          {aviso && <small className={s.error}>{aviso}</small>}
        </label>
      </div>
      {producto?.foto && (
        <label className={s.check}>
          <input type="checkbox" name="quitarFoto" /> Quitar la foto actual
        </label>
      )}

      <label className={s.campo}>
        <span>Nombre</span>
        <input name="nombre" required maxLength={120} defaultValue={producto?.nombre} className={s.input} placeholder="Ej. Playera Dri-FIT negra" />
      </label>

      <div className={s.fila2}>
        <label className={s.campo}>
          <span>Marca</span>
          <input name="marca" maxLength={60} defaultValue={producto?.marca} className={s.input} list={idLista} placeholder="Ej. Nike" />
          <datalist id={idLista}>
            {marcas.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        <label className={s.campo}>
          <span>Línea</span>
          <select name="linea" defaultValue={producto?.linea ?? "sport"} className={s.select}>
            {LINEAS.map((l) => (
              <option key={l} value={l}>
                {NOMBRE_LINEA[l]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={s.fila2}>
        <label className={s.campo}>
          <span>Precio (MXN)</span>
          <input name="precio" inputMode="decimal" defaultValue={producto?.precio ?? ""} className={s.input} placeholder="Ej. 899 (vacío = por confirmar)" />
        </label>
        <label className={s.campo}>
          <span>Tallas</span>
          <input name="tallas" defaultValue={producto?.tallas.join(", ")} className={s.input} placeholder="Ej. S, M, L, XL" />
        </label>
      </div>

      <label className={s.campo}>
        <span>Descripción (opcional)</span>
        <textarea name="descripcion" maxLength={600} defaultValue={producto?.descripcion} className={s.textarea} placeholder="Tela, corte, para qué sirve…" />
      </label>

      <div className={s.fila2}>
        <label className={s.campo}>
          <span>Orden en la página</span>
          <input name="orden" type="number" min={0} max={9999} defaultValue={producto?.orden ?? 0} className={s.input} />
          <small>Los números más bajos salen primero.</small>
        </label>
        <label className={s.check} style={{ alignSelf: "center" }}>
          <input type="checkbox" name="disponible" defaultChecked={producto?.disponible ?? true} /> Mostrar en la página
        </label>
      </div>

      <div className={s.acciones}>
        <button type="submit" className={s.btn} disabled={pendiente || procesando}>
          {pendiente ? "Guardando…" : producto ? "Guardar cambios" : "Agregar producto"}
        </button>
      </div>
      <p aria-live="polite" className={estado?.ok ? s.ok : s.error}>
        {estado?.mensaje}
      </p>
    </form>
  );
}
