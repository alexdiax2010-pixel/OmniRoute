"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { registrarVenta, type EstadoVenta } from "@/lib/ventas/acciones";
import { CANALES, NOMBRE_CANAL, formatoMXN } from "@/lib/ventas/tipos";
import s from "@/app/panel/panel.module.css";

export type OpcionProducto = { id: string; nombre: string; marca: string; precio: number | null; tallas: string[] };

type Props = { productos: OpcionProducto[]; hoy: string };

const TALLAS_COMUNES = ["XS", "S", "M", "L", "XL", "XXL", "Unitalla"];

/** Registrar una venta en segundos: elige producto (o escríbelo), talla, cantidad y canal. */
export function FormVenta({ productos, hoy }: Props) {
  const [estado, enviar, pendiente] = useActionState<EstadoVenta, FormData>(registrarVenta, null);
  const form = useRef<HTMLFormElement>(null);
  const [productoId, setProductoId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [marca, setMarca] = useState("");
  const [precio, setPrecio] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const elegido = productos.find((p) => p.id === productoId) ?? null;
  const tallas = elegido?.tallas.length ? elegido.tallas : TALLAS_COMUNES;

  useEffect(() => {
    if (estado?.ok) {
      form.current?.reset();
      setProductoId("");
      setDescripcion("");
      setMarca("");
      setPrecio("");
      setCantidad("1");
    }
  }, [estado]);

  function elegir(id: string) {
    setProductoId(id);
    const p = productos.find((x) => x.id === id);
    if (p) {
      setDescripcion(p.nombre);
      setMarca(p.marca);
      setPrecio(p.precio != null ? String(p.precio) : "");
    }
  }

  const total = Number(cantidad) * Number(String(precio).replace(/[$,\s]/g, ""));

  return (
    <form ref={form} action={enviar} className={s.form} aria-label="Registrar venta">
      {productos.length > 0 && (
        <label className={`${s.campo} ${s.ancho}`}>
          <span>Producto del catálogo</span>
          <select className={s.input} name="producto_id" value={productoId} onChange={(e) => elegir(e.target.value)}>
            <option value="">— Otro (escríbelo abajo) —</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.marca ? `${p.marca} · ` : ""}
                {p.nombre}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className={`${s.campo} ${s.ancho}`}>
        <span>¿Qué se vendió?</span>
        <input className={s.input} name="descripcion" required maxLength={160} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej. Hoodie gris oversize" />
      </label>
      <label className={s.campo}>
        <span>Marca</span>
        <input className={s.input} name="marca" maxLength={60} value={marca} onChange={(e) => setMarca(e.target.value)} list="marcas-venta" placeholder="Nike, On…" />
        <datalist id="marcas-venta">
          {["Nike", "On", "Maja", "Gymshark"].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </label>
      <label className={s.campo}>
        <span>Talla</span>
        <input className={s.input} name="talla" maxLength={12} list="tallas-venta" placeholder="M" key={productoId} />
        <datalist id="tallas-venta">
          {tallas.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </label>
      <label className={s.campo}>
        <span>Piezas</span>
        <input className={s.input} name="cantidad" type="number" min={1} max={999} step={1} required inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
      </label>
      <label className={s.campo}>
        <span>Precio por pieza (MXN)</span>
        <input className={s.input} name="precio_unitario" required inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="0" />
      </label>
      <label className={s.campo}>
        <span>¿Dónde se vendió?</span>
        <select className={s.input} name="canal" defaultValue="tienda">
          {CANALES.map((c) => (
            <option key={c} value={c}>
              {NOMBRE_CANAL[c]}
            </option>
          ))}
        </select>
      </label>
      <label className={s.campo}>
        <span>Fecha</span>
        <input className={s.input} name="fecha" type="date" required max={hoy} defaultValue={hoy} />
      </label>
      <div className={s.pie}>
        <button type="submit" className={s.btn} disabled={pendiente}>
          {pendiente ? "Guardando…" : "Registrar venta"}
        </button>
        {Number.isFinite(total) && total > 0 && <span className={s.totalVivo}>Total: {formatoMXN(total)}</span>}
        <span aria-live="polite" className={estado?.ok ? s.ok : s.error}>
          {estado?.mensaje}
        </span>
      </div>
    </form>
  );
}
