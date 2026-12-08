import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigurado } from "@/lib/data";

/**
 * Accesos al panel de la tienda (usuario + hash de contraseña). SOLO servidor.
 *  - Supabase: tabla public.accesos_tienda, solo con service role (no tiene políticas RLS).
 *  - Local: .data/accesos-tienda.json (o SKY_ACCESOS_FILE).
 */

export type Acceso = { prospecto_id: string; usuario: string; hash: string; version: number; actualizado: string };

const archivo = () => process.env.SKY_ACCESOS_FILE ?? path.join(process.cwd(), ".data", "accesos-tienda.json");
let cola: Promise<unknown> = Promise.resolve();

async function leerLocal(): Promise<Acceso[]> {
  try {
    return JSON.parse(await fs.readFile(archivo(), "utf8")) as Acceso[];
  } catch {
    return [];
  }
}

function mutarLocal<T>(fn: (lista: Acceso[]) => T): Promise<T> {
  const p = cola.then(async () => {
    const lista = await leerLocal();
    const r = fn(lista);
    await fs.mkdir(path.dirname(archivo()), { recursive: true });
    const tmp = `${archivo()}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(lista, null, 2), { mode: 0o600 });
    await fs.rename(tmp, archivo());
    return r;
  });
  cola = p.catch(() => {});
  return p;
}

async function servicio() {
  const { clienteServicio } = await import("@/lib/supabase/servidor");
  return clienteServicio();
}

function deFila(r: Record<string, unknown>): Acceso {
  return {
    prospecto_id: String(r.prospecto_id),
    usuario: String(r.usuario),
    hash: String(r.hash),
    version: Number(r.version ?? 1),
    actualizado: String(r.actualizado ?? ""),
  };
}

export async function accesoPorUsuario(usuario: string): Promise<Acceso | null> {
  if (!supabaseConfigurado()) return (await leerLocal()).find((a) => a.usuario === usuario) ?? null;
  const { data, error } = await (await servicio()).from("accesos_tienda").select("*").eq("usuario", usuario).maybeSingle();
  if (error) throw new Error("accesos: lectura falló");
  return data ? deFila(data) : null;
}

export async function accesoDeProspecto(prospectoId: string): Promise<Acceso | null> {
  if (!supabaseConfigurado()) return (await leerLocal()).find((a) => a.prospecto_id === prospectoId) ?? null;
  const { data, error } = await (await servicio()).from("accesos_tienda").select("*").eq("prospecto_id", prospectoId).maybeSingle();
  if (error) throw new Error("accesos: lectura falló");
  return data ? deFila(data) : null;
}

export type ResultadoGuardar = { ok: true } | { ok: false; motivo: "usuario-ocupado" };

/** Crea o reemplaza el acceso de la tienda. Sube la versión: las sesiones abiertas se cierran. */
export async function guardarAcceso(prospectoId: string, usuario: string, hash: string): Promise<ResultadoGuardar> {
  const ahora = new Date().toISOString();
  if (!supabaseConfigurado()) {
    return mutarLocal((l) => {
      if (l.some((a) => a.usuario === usuario && a.prospecto_id !== prospectoId)) return { ok: false, motivo: "usuario-ocupado" } as const;
      const i = l.findIndex((a) => a.prospecto_id === prospectoId);
      const version = i >= 0 ? l[i].version + 1 : 1;
      const fila = { prospecto_id: prospectoId, usuario, hash, version, actualizado: ahora };
      if (i >= 0) l[i] = fila;
      else l.push(fila);
      return { ok: true } as const;
    });
  }
  const db = await servicio();
  const otro = await accesoPorUsuario(usuario);
  if (otro && otro.prospecto_id !== prospectoId) return { ok: false, motivo: "usuario-ocupado" };
  const actual = await accesoDeProspecto(prospectoId);
  const { error } = await db
    .from("accesos_tienda")
    .upsert({ prospecto_id: prospectoId, usuario, hash, version: (actual?.version ?? 0) + 1, actualizado: ahora }, { onConflict: "prospecto_id" });
  if (error) {
    if (error.code === "23505") return { ok: false, motivo: "usuario-ocupado" };
    throw new Error("accesos: guardar falló");
  }
  return { ok: true };
}

export async function quitarAcceso(prospectoId: string): Promise<void> {
  if (!supabaseConfigurado()) {
    await mutarLocal((l) => {
      const i = l.findIndex((a) => a.prospecto_id === prospectoId);
      if (i >= 0) l.splice(i, 1);
    });
    return;
  }
  const { error } = await (await servicio()).from("accesos_tienda").delete().eq("prospecto_id", prospectoId);
  if (error) throw new Error("accesos: borrar falló");
}
