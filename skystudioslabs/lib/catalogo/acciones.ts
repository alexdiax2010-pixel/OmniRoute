"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { obtenerSesion, secreto } from "@/lib/auth";
import { getRepo } from "@/lib/data";
import { hashIp } from "@/lib/lead";
import { validarFoto, type TipoFoto } from "@/lib/portal/imagen";
import { carpetaConCatalogo, leerFormularioProducto } from "./tipos";
import {
  actualizarProducto,
  borrarFotoCatalogo,
  borrarProducto,
  crearProducto,
  obtenerProducto,
  subirFotoCatalogo,
} from "./repo";

/**
 * Server Actions del panel de catálogo. Son endpoints públicos, así que CADA una resuelve quién
 * llama:
 *  - cliente del portal → SIEMPRE el prospecto de su sesión (se ignora cualquier id del formulario)
 *    y solo si tiene una página con catálogo.
 *  - admin → el prospecto del campo "prospecto" (validado y existente).
 * Nunca devolvemos mensajes de error crudos.
 */

export type EstadoCatalogo = { ok: boolean; mensaje: string } | null;

const idProducto = z.string().uuid();
const idProspecto = z.string().trim().min(1).max(120);
const LIMITE_HORA = 120;

async function quien(f: FormData): Promise<{ prospectoId: string; rol: "admin" | "cliente" } | null> {
  const sesion = await obtenerSesion();
  if (!sesion) return null;
  const repo = await getRepo();
  if (sesion.rol === "cliente") {
    const sitios = (await repo.listarSitios()).filter((x) => x.prospecto_id === sesion.prospectoId);
    if (!sitios.some((x) => carpetaConCatalogo(x.carpeta))) return null;
    return { prospectoId: sesion.prospectoId, rol: "cliente" };
  }
  const r = idProspecto.safeParse(f.get("prospecto"));
  if (!r.success) return null;
  return (await repo.obtenerProspecto(r.data)) ? { prospectoId: r.data, rol: "admin" } : null;
}

function refrescar(prospectoId: string) {
  revalidatePath("/portal/catalogo");
  revalidatePath(`/admin/catalogo/${prospectoId}`);
}

async function leerFoto(f: FormData): Promise<{ ok: true; foto: { bytes: Uint8Array; tipo: TipoFoto } | null } | { ok: false; mensaje: string }> {
  const archivo = f.get("foto");
  if (!(archivo instanceof File) || archivo.size === 0) return { ok: true, foto: null };
  if (archivo.size > 300 * 1024) return { ok: false, mensaje: "La foto pesa más de 300 KB. Intenta con otra o recórtala." };
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const v = validarFoto(bytes, archivo.type);
  if (!v.ok) return { ok: false, mensaje: v.error };
  return { ok: true, foto: { bytes, tipo: v.tipo } };
}

async function limitar(prospectoId: string): Promise<boolean> {
  const repo = await getRepo();
  const n = await repo.registrarEnvio(hashIp(`catalogo:${prospectoId}`, secreto()), new Date(Date.now() - 3600_000).toISOString());
  return n <= LIMITE_HORA;
}

/** Crea (sin "id") o edita (con "id") un producto. */
export async function guardarProducto(_prev: EstadoCatalogo, f: FormData): Promise<EstadoCatalogo> {
  const q = await quien(f);
  if (!q) return { ok: false, mensaje: "Tu sesión terminó o no tienes acceso a este catálogo. Vuelve a entrar." };
  const datos = leerFormularioProducto(f);
  if (!datos.success) return { ok: false, mensaje: datos.error.issues[0]?.message ?? "Revisa los datos del producto." };
  const crudoId = String(f.get("id") ?? "");
  const id = crudoId ? idProducto.safeParse(crudoId) : null;
  if (id && !id.success) return { ok: false, mensaje: "Producto no válido." };
  const foto = await leerFoto(f);
  if (!foto.ok) return { ok: false, mensaje: foto.mensaje };

  try {
    if (!(await limitar(q.prospectoId))) return { ok: false, mensaje: "Hiciste muchos cambios seguidos. Espera unos minutos." };
    if (!id) {
      const ruta = foto.foto ? await subirFotoCatalogo(q.prospectoId, foto.foto.bytes, foto.foto.tipo) : null;
      await crearProducto(q.prospectoId, datos.data, ruta);
      refrescar(q.prospectoId);
      return { ok: true, mensaje: "Producto agregado. Ya aparece en tu página (puede tardar hasta un minuto)." };
    }
    const previo = await obtenerProducto(q.prospectoId, id.data);
    if (!previo) return { ok: false, mensaje: "Ese producto ya no existe." };
    const quitar = f.get("quitarFoto") === "on";
    let nuevaFoto: string | null | undefined;
    if (foto.foto) nuevaFoto = await subirFotoCatalogo(q.prospectoId, foto.foto.bytes, foto.foto.tipo);
    else if (quitar) nuevaFoto = null;
    await actualizarProducto(q.prospectoId, id.data, { ...datos.data, ...(nuevaFoto !== undefined ? { foto: nuevaFoto } : {}) });
    if (nuevaFoto !== undefined && previo.foto) await borrarFotoCatalogo(q.prospectoId, previo.foto);
    refrescar(q.prospectoId);
    return { ok: true, mensaje: "Cambios guardados." };
  } catch (e) {
    console.error("[catalogo] guardar falló", e instanceof Error ? e.message : "");
    return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo en unos minutos." };
  }
}

export async function borrarProductoAccion(_prev: EstadoCatalogo, f: FormData): Promise<EstadoCatalogo> {
  const q = await quien(f);
  if (!q) return { ok: false, mensaje: "Tu sesión terminó. Vuelve a entrar." };
  const id = idProducto.safeParse(f.get("id"));
  if (!id.success) return { ok: false, mensaje: "Producto no válido." };
  try {
    const previo = await borrarProducto(q.prospectoId, id.data);
    if (previo?.foto) await borrarFotoCatalogo(q.prospectoId, previo.foto);
    refrescar(q.prospectoId);
    return { ok: true, mensaje: "Producto eliminado." };
  } catch (e) {
    console.error("[catalogo] borrar falló", e instanceof Error ? e.message : "");
    return { ok: false, mensaje: "No se pudo eliminar. Inténtalo de nuevo." };
  }
}

/** Mostrar u ocultar un producto en la página sin borrarlo. */
export async function alternarDisponible(_prev: EstadoCatalogo, f: FormData): Promise<EstadoCatalogo> {
  const q = await quien(f);
  if (!q) return { ok: false, mensaje: "Tu sesión terminó. Vuelve a entrar." };
  const id = idProducto.safeParse(f.get("id"));
  if (!id.success) return { ok: false, mensaje: "Producto no válido." };
  try {
    const previo = await obtenerProducto(q.prospectoId, id.data);
    if (!previo) return { ok: false, mensaje: "Ese producto ya no existe." };
    await actualizarProducto(q.prospectoId, id.data, { disponible: !previo.disponible });
    refrescar(q.prospectoId);
    return { ok: true, mensaje: previo.disponible ? "Producto oculto de la página." : "Producto visible en la página." };
  } catch (e) {
    console.error("[catalogo] alternar falló", e instanceof Error ? e.message : "");
    return { ok: false, mensaje: "No se pudo cambiar. Inténtalo de nuevo." };
  }
}
