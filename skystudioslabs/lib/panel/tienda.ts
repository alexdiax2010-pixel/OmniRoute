import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/auth";
import { getRepo } from "@/lib/data";
import { sitioConCatalogo, urlSitio } from "@/lib/catalogo/sitio";

export type Tienda = { prospectoId: string; email: string; nombre: string; paginaUrl: string };

/**
 * Panel de la tienda (/panel): SOLO clientes con una página con catálogo. El prospecto sale
 * siempre de la sesión. Sin sesión → /panel/login; cliente sin tienda → su portal normal.
 */
export const requerirTienda = cache(async (): Promise<Tienda> => {
  const sesion = await obtenerSesion();
  if (sesion?.rol !== "cliente") redirect("/panel/login");
  const repo = await getRepo();
  const sitio = sitioConCatalogo(await repo.listarSitios(), sesion.prospectoId);
  if (!sitio) redirect("/portal");
  let nombre = "Tu tienda";
  try {
    nombre = (await repo.obtenerProspecto(sesion.prospectoId))?.nombre?.trim() || nombre;
  } catch {
    // el nombre es decorativo; el panel sigue funcionando
  }
  return { prospectoId: sesion.prospectoId, email: sesion.email, nombre, paginaUrl: urlSitio(sitio) };
});
