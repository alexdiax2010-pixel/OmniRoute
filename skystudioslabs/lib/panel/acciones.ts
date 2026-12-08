"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requerirAdmin, secreto } from "@/lib/auth";
import { crearSesionTienda } from "@/lib/auth-tienda";
import { getRepo } from "@/lib/data";
import { hashIp, ipDeCabeceras } from "@/lib/lead";
import { carpetaConCatalogo } from "@/lib/catalogo/tipos";
import { accesoPorUsuario, guardarAcceso, quitarAcceso } from "./accesos";
import { HASH_RELLENO, esquemaClave, esquemaUsuario, hashClave, verificarClave } from "./clave";
import { sitiosDeTienda } from "./datos";

export type EstadoAcceso = { ok: boolean; mensaje: string; error?: boolean; usuario?: string } | null;

const LIMITE_IP_15MIN = 8;
const LIMITE_USUARIO_15MIN = 10;
const INCORRECTO = "Usuario o contraseña incorrectos.";

/** Entrar al panel de la tienda con usuario y contraseña. Límite por IP y por usuario. */
export async function entrarTienda(_prev: EstadoAcceso, f: FormData): Promise<EstadoAcceso> {
  const u = esquemaUsuario.safeParse(String(f.get("usuario") ?? ""));
  const clave = String(f.get("clave") ?? "");
  if (!clave || clave.length > 128) return { ok: false, mensaje: "Escribe tu usuario y contraseña.", error: true };
  let destino: string | null = null;
  try {
    const repo = await getRepo();
    const ip = ipDeCabeceras(await headers());
    const hace15 = new Date(Date.now() - 15 * 60_000).toISOString();
    if ((await repo.registrarEnvio(hashIp(`panel-ip:${ip}`, secreto()), hace15)) > LIMITE_IP_15MIN)
      return { ok: false, mensaje: "Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.", error: true };
    const usuario = u.success ? u.data : "";
    if (usuario && (await repo.registrarEnvio(hashIp(`panel-usuario:${usuario}`, secreto()), hace15)) > LIMITE_USUARIO_15MIN)
      return { ok: false, mensaje: "Demasiados intentos con este usuario. Espera 15 minutos.", error: true };
    const acceso = usuario ? await accesoPorUsuario(usuario) : null;
    // Siempre se calcula un hash (aunque el usuario no exista) para no delatarlo por tiempos.
    const ok = verificarClave(clave, acceso?.hash ?? HASH_RELLENO) && Boolean(acceso);
    if (!ok || !acceso) return { ok: false, mensaje: INCORRECTO, error: true, usuario };
    await crearSesionTienda(acceso.prospecto_id, acceso.usuario, acceso.version);
    destino = "/panel";
  } catch (e) {
    console.error("[panel] entrar falló", e instanceof Error ? e.name : "");
    return { ok: false, mensaje: "No se pudo entrar. Inténtalo de nuevo.", error: true };
  }
  redirect(destino);
}

const idProspecto = z.string().trim().min(1).max(120);

/** CRM: crea o cambia el usuario y la contraseña del panel de una tienda. Cierra sus sesiones abiertas. */
export async function guardarAccesoTienda(_prev: EstadoAcceso, f: FormData): Promise<EstadoAcceso> {
  await requerirAdmin();
  const id = idProspecto.safeParse(f.get("prospecto"));
  if (!id.success) return { ok: false, mensaje: "Cliente no válido.", error: true };
  const u = esquemaUsuario.safeParse(String(f.get("usuario") ?? ""));
  if (!u.success) return { ok: false, mensaje: u.error.issues[0]?.message ?? "Usuario no válido.", error: true };
  const c = esquemaClave.safeParse(String(f.get("clave") ?? ""));
  if (!c.success) return { ok: false, mensaje: c.error.issues[0]?.message ?? "Contraseña no válida.", error: true };
  try {
    const repo = await getRepo();
    if (!(await repo.obtenerProspecto(id.data))) return { ok: false, mensaje: "Cliente no encontrado.", error: true };
    if (!(await sitiosDeTienda(id.data)).some((s) => s.activo && carpetaConCatalogo(s.carpeta)))
      return { ok: false, mensaje: "Este cliente no tiene una página con catálogo, así que no tiene panel de tienda.", error: true };
    const r = await guardarAcceso(id.data, u.data, hashClave(c.data));
    if (!r.ok) return { ok: false, mensaje: "Ese usuario ya lo usa otra tienda. Elige otro.", error: true };
    await repo.agregarNota(id.data, { t: new Date().toISOString(), txt: `Acceso al panel con contraseña actualizado (usuario: ${u.data}).` });
  } catch (e) {
    console.error("[panel] guardar acceso falló", e instanceof Error ? e.name : "");
    return { ok: false, mensaje: "No se pudo guardar el acceso.", error: true };
  }
  revalidatePath(`/admin/prospectos/${id.data}`);
  return { ok: true, mensaje: `Listo. La tienda entra en /panel con el usuario «${u.data}» y la contraseña que escribiste.` };
}

export async function quitarAccesoTienda(_prev: EstadoAcceso, f: FormData): Promise<EstadoAcceso> {
  await requerirAdmin();
  const id = idProspecto.safeParse(f.get("prospecto"));
  if (!id.success) return { ok: false, mensaje: "Cliente no válido.", error: true };
  try {
    await quitarAcceso(id.data);
    await (await getRepo()).agregarNota(id.data, { t: new Date().toISOString(), txt: "Acceso al panel con contraseña quitado." });
  } catch {
    return { ok: false, mensaje: "No se pudo quitar el acceso.", error: true };
  }
  revalidatePath(`/admin/prospectos/${id.data}`);
  return { ok: true, mensaje: "Acceso quitado. Sus sesiones abiertas se cerraron." };
}
