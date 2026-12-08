import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfigurado } from "@/lib/data";
import { supabaseUrl } from "@/lib/supabase/env";
import { EXT_FOTO, type TipoFoto } from "@/lib/portal/imagen";
import { ordenarProductos, LINEAS, type DatosProducto, type Linea, type Producto } from "./tipos";

/**
 * Datos del catálogo.
 *  - Supabase: tabla public.productos + bucket público "catalogo".
 *      Panel (cliente o admin) → cliente con la SESIÓN (RLS: el cliente solo toca lo suyo).
 *      Admin que entró con código especial (sin sesión de Supabase) → service role (el llamador ya exigió admin).
 *      Página pública → service role, solo lectura de productos disponibles (lo filtra vistaPublica).
 *  - Local (desarrollo/pruebas): .data/catalogo.json y .data/catalogo-fotos/.
 * Todas las funciones reciben el prospectoId ya resuelto por el llamador (de la sesión, nunca del formulario
 * para clientes) y lo vuelven a usar como filtro en cada consulta.
 */

const RUTA_RE = /^([A-Za-z0-9_.-]{1,120})\/([0-9a-f-]{36}\.(?:webp|jpg|png))$/;

export function rutaFotoValida(ruta: string, prospectoId?: string): boolean {
  const m = ruta.match(RUTA_RE);
  if (!m || m[1] === "." || m[1] === "..") return false;
  return prospectoId === undefined || m[1] === prospectoId;
}

async function bd(): Promise<SupabaseClient> {
  const { clienteSesion, clienteServicio } = await import("@/lib/supabase/servidor");
  const { sinSesionSupabase } = await import("@/lib/auth-tienda");
  // Admin con código o tienda con contraseña: no hay sesión de Supabase → service role
  // (todas las consultas de este módulo filtran por el prospecto que resolvió el servidor).
  return (await sinSesionSupabase()) ? clienteServicio() : clienteSesion();
}

async function bdServicio(): Promise<SupabaseClient> {
  const { clienteServicio } = await import("@/lib/supabase/servidor");
  return clienteServicio();
}

function deFila(r: Record<string, unknown>): Producto {
  const linea = String(r.linea ?? "sport");
  return {
    id: String(r.id),
    prospecto_id: String(r.prospecto_id),
    nombre: String(r.nombre ?? ""),
    marca: String(r.marca ?? ""),
    linea: ((LINEAS as readonly string[]).includes(linea) ? linea : "sport") as Linea,
    descripcion: String(r.descripcion ?? ""),
    precio: r.precio == null ? null : Number(r.precio),
    tallas: (r.tallas as string[] | null) ?? [],
    foto: (r.foto as string | null) ?? null,
    disponible: Boolean(r.disponible),
    orden: Number(r.orden ?? 0),
    creado: String(r.creado ?? ""),
    actualizado: String(r.actualizado ?? ""),
  };
}

// --------------------------------------------------------------------------- local
const dirLocal = () => path.join(process.cwd(), ".data");
const archivoLocal = () => process.env.SKY_CATALOGO_FILE ?? path.join(dirLocal(), "catalogo.json");
const fotosLocal = () => path.join(dirLocal(), "catalogo-fotos");
let cola: Promise<unknown> = Promise.resolve();

async function leerLocal(): Promise<Producto[]> {
  try {
    return JSON.parse(await fs.readFile(archivoLocal(), "utf8")) as Producto[];
  } catch {
    return [];
  }
}

function mutarLocal<T>(fn: (lista: Producto[]) => T): Promise<T> {
  const p = cola.then(async () => {
    const lista = await leerLocal();
    const r = fn(lista);
    await fs.mkdir(path.dirname(archivoLocal()), { recursive: true });
    const tmp = `${archivoLocal()}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(lista, null, 2));
    await fs.rename(tmp, archivoLocal());
    return r;
  });
  cola = p.catch(() => {});
  return p;
}

// --------------------------------------------------------------------------- API
export async function listarProductos(prospectoId: string): Promise<Producto[]> {
  if (!supabaseConfigurado()) return ordenarProductos((await leerLocal()).filter((p) => p.prospecto_id === prospectoId));
  const { data, error } = await (await bd()).from("productos").select("*").eq("prospecto_id", prospectoId);
  if (error) throw new Error(`catálogo: ${error.message}`);
  return ordenarProductos((data ?? []).map(deFila));
}

/** Para la página pública (service role). El llamador filtra con vistaPublica. */
export async function listarProductosPublicos(prospectoId: string): Promise<Producto[]> {
  if (!supabaseConfigurado()) return (await leerLocal()).filter((p) => p.prospecto_id === prospectoId && p.disponible);
  const { data, error } = await (await bdServicio())
    .from("productos")
    .select("*")
    .eq("prospecto_id", prospectoId)
    .eq("disponible", true);
  if (error) throw new Error(`catálogo: ${error.message}`);
  return (data ?? []).map(deFila);
}

export async function obtenerProducto(prospectoId: string, id: string): Promise<Producto | null> {
  return (await listarProductos(prospectoId)).find((p) => p.id === id) ?? null;
}

export async function crearProducto(prospectoId: string, datos: DatosProducto, foto: string | null): Promise<Producto> {
  if (!supabaseConfigurado()) {
    const ahora = new Date().toISOString();
    const nuevo: Producto = { id: randomUUID(), prospecto_id: prospectoId, ...datos, foto, creado: ahora, actualizado: ahora };
    await mutarLocal((lista) => lista.push(nuevo));
    return nuevo;
  }
  const { data, error } = await (await bd())
    .from("productos")
    .insert({ prospecto_id: prospectoId, ...datos, foto })
    .select("*")
    .single();
  if (error || !data) throw new Error(`catálogo: ${error?.message ?? "sin datos"}`);
  return deFila(data);
}

export async function actualizarProducto(
  prospectoId: string,
  id: string,
  cambios: Partial<DatosProducto> & { foto?: string | null }
): Promise<void> {
  if (!supabaseConfigurado()) {
    await mutarLocal((lista) => {
      const p = lista.find((x) => x.id === id && x.prospecto_id === prospectoId);
      if (!p) throw new Error("catálogo: producto no encontrado");
      Object.assign(p, cambios, { actualizado: new Date().toISOString() });
    });
    return;
  }
  const { data, error } = await (await bd())
    .from("productos")
    .update(cambios)
    .eq("id", id)
    .eq("prospecto_id", prospectoId)
    .select("id");
  if (error) throw new Error(`catálogo: ${error.message}`);
  if (!data?.length) throw new Error("catálogo: producto no encontrado");
}

export async function borrarProducto(prospectoId: string, id: string): Promise<Producto | null> {
  const previo = await obtenerProducto(prospectoId, id);
  if (!previo) return null;
  if (!supabaseConfigurado()) {
    await mutarLocal((lista) => {
      const i = lista.findIndex((x) => x.id === id && x.prospecto_id === prospectoId);
      if (i >= 0) lista.splice(i, 1);
    });
    return previo;
  }
  const { error } = await (await bd()).from("productos").delete().eq("id", id).eq("prospecto_id", prospectoId);
  if (error) throw new Error(`catálogo: ${error.message}`);
  return previo;
}

export async function subirFotoCatalogo(prospectoId: string, bytes: Uint8Array, tipo: TipoFoto): Promise<string> {
  const ruta = `${prospectoId}/${randomUUID()}.${EXT_FOTO[tipo]}`;
  if (!rutaFotoValida(ruta, prospectoId)) throw new Error("Ruta de foto inválida");
  if (!supabaseConfigurado()) {
    const destino = path.join(fotosLocal(), ruta);
    await fs.mkdir(path.dirname(destino), { recursive: true });
    await fs.writeFile(destino, bytes);
    return ruta;
  }
  const { error } = await (await bd()).storage.from("catalogo").upload(ruta, bytes, { contentType: tipo, upsert: false });
  if (error) {
    console.error("[catalogo] subida de foto falló", error.message);
    throw new Error("No se pudo subir la foto");
  }
  return ruta;
}

/** Borra una foto (sin lanzar: una foto huérfana no debe romper el guardado). */
export async function borrarFotoCatalogo(prospectoId: string, ruta: string | null): Promise<void> {
  if (!ruta || !rutaFotoValida(ruta, prospectoId)) return;
  try {
    if (!supabaseConfigurado()) {
      await fs.rm(path.join(fotosLocal(), ruta), { force: true });
      return;
    }
    const { error } = await (await bd()).storage.from("catalogo").remove([ruta]);
    if (error) console.error("[catalogo] no se pudo borrar la foto", error.message);
  } catch (e) {
    console.error("[catalogo] no se pudo borrar la foto", e instanceof Error ? e.message : "");
  }
}

/** URL pública de una foto. Local: la sirve app/catalogo-foto (solo desarrollo). */
export function urlFotoCatalogo(ruta: string): string {
  const base = supabaseConfigurado() ? supabaseUrl() : null;
  if (base) return `${base.replace(/\/$/, "")}/storage/v1/object/public/catalogo/${ruta}`;
  const raiz = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  return `${raiz}/catalogo-foto/${ruta}`;
}

/** Solo modo local: bytes de una foto. */
export async function leerFotoLocal(ruta: string): Promise<{ bytes: Buffer; tipo: string } | null> {
  if (supabaseConfigurado() || !rutaFotoValida(ruta)) return null;
  try {
    const bytes = await fs.readFile(path.join(fotosLocal(), ruta));
    const ext = path.extname(ruta).slice(1);
    return { bytes, tipo: ext === "jpg" ? "image/jpeg" : `image/${ext}` };
  } catch {
    return null;
  }
}
