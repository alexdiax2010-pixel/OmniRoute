"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { secreto } from "@/lib/auth";
import { hoyMX } from "@/lib/crm/fechas";
import { getRepo } from "@/lib/data";
import { hashIp } from "@/lib/lead";
import { quienTienda } from "@/lib/catalogo/quien";
import { obtenerProducto } from "@/lib/catalogo/repo";
import { leerFormularioVenta } from "./tipos";
import { borrarVenta, crearVenta } from "./repo";

/**
 * Server Actions para registrar ventas desde el panel de la tienda. Endpoints públicos: cada una
 * resuelve quién llama con quienTienda (el cliente solo puede tocar las ventas de su sesión).
 */

export type EstadoVenta = { ok: boolean; mensaje: string } | null;

const idVenta = z.string().uuid();
const LIMITE_HORA = 300;

async function limitar(prospectoId: string): Promise<boolean> {
  const repo = await getRepo();
  const n = await repo.registrarEnvio(hashIp(`ventas:${prospectoId}`, secreto()), new Date(Date.now() - 3600_000).toISOString());
  return n <= LIMITE_HORA;
}

function refrescar() {
  revalidatePath("/panel");
  revalidatePath("/panel/ventas");
}

export async function registrarVenta(_prev: EstadoVenta, f: FormData): Promise<EstadoVenta> {
  const q = await quienTienda(f);
  if (!q) return { ok: false, mensaje: "Tu sesión terminó o no tienes acceso a este panel. Vuelve a entrar." };
  const datos = leerFormularioVenta(f, hoyMX());
  if (!datos.success) return { ok: false, mensaje: datos.error.issues[0]?.message ?? "Revisa los datos de la venta." };
  if (!(await limitar(q.prospectoId))) return { ok: false, mensaje: "Demasiados cambios en poco tiempo. Espera unos minutos." };
  const venta = { ...datos.data };
  // Si eligió un producto del catálogo, debe ser suyo; completa marca si la dejó vacía.
  if (venta.producto_id) {
    try {
      const p = await obtenerProducto(q.prospectoId, venta.producto_id);
      if (!p) venta.producto_id = null;
      else if (!venta.marca) venta.marca = p.marca;
    } catch {
      venta.producto_id = null;
    }
  }
  try {
    await crearVenta(q.prospectoId, venta);
  } catch (e) {
    console.error("registrarVenta", e instanceof Error ? e.name : "error");
    return { ok: false, mensaje: "No pudimos guardar la venta. Intenta de nuevo." };
  }
  refrescar();
  return { ok: true, mensaje: "Venta registrada." };
}

export async function borrarVentaAccion(_prev: EstadoVenta, f: FormData): Promise<EstadoVenta> {
  const q = await quienTienda(f);
  if (!q) return { ok: false, mensaje: "Tu sesión terminó. Vuelve a entrar." };
  const id = idVenta.safeParse(f.get("id"));
  if (!id.success) return { ok: false, mensaje: "Venta no válida." };
  try {
    if (!(await borrarVenta(q.prospectoId, id.data))) return { ok: false, mensaje: "Esa venta ya no existe." };
  } catch (e) {
    console.error("borrarVenta", e instanceof Error ? e.name : "error");
    return { ok: false, mensaje: "No pudimos borrar la venta. Intenta de nuevo." };
  }
  refrescar();
  return { ok: true, mensaje: "Venta borrada." };
}
