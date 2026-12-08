import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/auth";
import { sitioConCatalogo, urlSitio } from "@/lib/catalogo/sitio";
import { nombreDeTienda, sitiosDeTienda } from "./datos";

export type Tienda = { prospectoId: string; email: string; nombre: string; paginaUrl: string };

/**
 * Panel de la tienda (/panel): SOLO clientes con una página con catálogo. El prospecto sale
 * siempre de la sesión (contraseña o enlace). Sin sesión → /panel/login; cliente sin tienda → portal.
 */
export const requerirTienda = cache(async (): Promise<Tienda> => {
  const sesion = await obtenerSesion();
  if (sesion?.rol !== "cliente") redirect("/panel/login");
  const sitio = sitioConCatalogo(await sitiosDeTienda(sesion.prospectoId), sesion.prospectoId);
  if (!sitio) redirect(sesion.via === "clave" ? "/panel/login" : "/portal");
  let nombre = "Tu tienda";
  try {
    nombre = (await nombreDeTienda(sesion.prospectoId))?.trim() || nombre;
  } catch {
    // el nombre es decorativo; el panel sigue funcionando
  }
  return { prospectoId: sesion.prospectoId, email: sesion.email, nombre, paginaUrl: urlSitio(sitio) };
});
