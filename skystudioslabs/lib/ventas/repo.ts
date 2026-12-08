import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfigurado } from "@/lib/data";
import { CANALES, type Canal, type DatosVenta, type Venta } from "./tipos";

/**
 * Ventas de la tienda.
 *  - Supabase: tabla public.ventas con la SESIÓN (RLS: el cliente solo ve las suyas); admin por código → service role.
 *  - Local (desarrollo/pruebas): .data/ventas.json (o SKY_VENTAS_FILE).
 * El prospectoId siempre lo resuelve el llamador (de la sesión para clientes) y se usa como filtro.
 */

async function bd(): Promise<SupabaseClient> {
  const { clienteSesion, clienteServicio } = await import("@/lib/supabase/servidor");
  const { sinSesionSupabase } = await import("@/lib/auth-tienda");
  // Admin con código o tienda con contraseña: no hay sesión de Supabase → service role
  // (todas las consultas de este módulo filtran por el prospecto que resolvió el servidor).
  return (await sinSesionSupabase()) ? clienteServicio() : clienteSesion();
}

function deFila(r: Record<string, unknown>): Venta {
  const canal = String(r.canal ?? "tienda");
  return {
    id: String(r.id),
    prospecto_id: String(r.prospecto_id),
    fecha: String(r.fecha ?? "").slice(0, 10),
    producto_id: (r.producto_id as string | null) ?? null,
    descripcion: String(r.descripcion ?? ""),
    marca: String(r.marca ?? ""),
    talla: String(r.talla ?? ""),
    cantidad: Number(r.cantidad ?? 0),
    precio_unitario: Number(r.precio_unitario ?? 0),
    canal: ((CANALES as readonly string[]).includes(canal) ? canal : "otro") as Canal,
    creado: String(r.creado ?? ""),
  };
}

const archivo = () => process.env.SKY_VENTAS_FILE ?? path.join(process.cwd(), ".data", "ventas.json");
let cola: Promise<unknown> = Promise.resolve();

async function leerLocal(): Promise<Venta[]> {
  try {
    return JSON.parse(await fs.readFile(archivo(), "utf8")) as Venta[];
  } catch {
    return [];
  }
}

function mutarLocal<T>(fn: (lista: Venta[]) => T): Promise<T> {
  const p = cola.then(async () => {
    const lista = await leerLocal();
    const r = fn(lista);
    await fs.mkdir(path.dirname(archivo()), { recursive: true });
    const tmp = `${archivo()}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(lista, null, 2));
    await fs.rename(tmp, archivo());
    return r;
  });
  cola = p.catch(() => {});
  return p;
}

const ordenar = (l: Venta[]) => [...l].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado.localeCompare(a.creado));

/** Ventas del prospecto desde `desde` (YYYY-MM-DD), de la más reciente a la más vieja. */
export async function listarVentas(prospectoId: string, desde: string): Promise<Venta[]> {
  if (!supabaseConfigurado()) return ordenar((await leerLocal()).filter((v) => v.prospecto_id === prospectoId && v.fecha >= desde));
  const db = await bd();
  const filas: Record<string, unknown>[] = [];
  // Paginado: PostgREST limita las respuestas (1000 filas por defecto).
  for (let pagina = 0; pagina < 50; pagina++) {
    const { data, error } = await db
      .from("ventas")
      .select("*")
      .eq("prospecto_id", prospectoId)
      .gte("fecha", desde)
      .order("fecha", { ascending: false })
      .order("creado", { ascending: false })
      .range(pagina * 1000, pagina * 1000 + 999);
    if (error) throw new Error(`ventas: ${error.message}`);
    filas.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return filas.map(deFila);
}

export async function crearVenta(prospectoId: string, datos: DatosVenta): Promise<Venta> {
  if (!supabaseConfigurado()) {
    const nueva: Venta = { id: randomUUID(), prospecto_id: prospectoId, ...datos, creado: new Date().toISOString() };
    await mutarLocal((l) => l.push(nueva));
    return nueva;
  }
  const { data, error } = await (await bd()).from("ventas").insert({ prospecto_id: prospectoId, ...datos }).select("*").single();
  if (error || !data) throw new Error(`ventas: ${error?.message ?? "sin datos"}`);
  return deFila(data);
}

export async function borrarVenta(prospectoId: string, id: string): Promise<boolean> {
  if (!supabaseConfigurado()) {
    return mutarLocal((l) => {
      const i = l.findIndex((v) => v.id === id && v.prospecto_id === prospectoId);
      if (i < 0) return false;
      l.splice(i, 1);
      return true;
    });
  }
  const { data, error } = await (await bd()).from("ventas").delete().eq("id", id).eq("prospecto_id", prospectoId).select("id");
  if (error) throw new Error(`ventas: ${error.message}`);
  return Boolean(data?.length);
}
