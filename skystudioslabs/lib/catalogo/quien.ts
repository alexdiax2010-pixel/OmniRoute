import "server-only";
import { z } from "zod";
import { obtenerSesion } from "@/lib/auth";
import { getRepo } from "@/lib/data";
import { sitiosDeTienda } from "@/lib/panel/datos";
import { carpetaConCatalogo } from "./tipos";

const idProspecto = z.string().trim().min(1).max(120);

/**
 * Quién llama a una acción del panel de la tienda (catálogo o ventas):
 *  - cliente → SIEMPRE el prospecto de su sesión (se ignora cualquier id del formulario),
 *    y solo si tiene una página con catálogo.
 *  - admin → el prospecto del campo "prospecto" (validado y existente).
 */
export async function quienTienda(f: FormData): Promise<{ prospectoId: string; rol: "admin" | "cliente" } | null> {
  const sesion = await obtenerSesion();
  if (!sesion) return null;
  if (sesion.rol === "cliente") {
    const sitios = await sitiosDeTienda(sesion.prospectoId);
    if (!sitios.some((x) => carpetaConCatalogo(x.carpeta))) return null;
    return { prospectoId: sesion.prospectoId, rol: "cliente" };
  }
  const r = idProspecto.safeParse(f.get("prospecto"));
  if (!r.success) return null;
  const repo = await getRepo();
  return (await repo.obtenerProspecto(r.data)) ? { prospectoId: r.data, rol: "admin" } : null;
}
