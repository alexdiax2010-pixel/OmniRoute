import "server-only";
import type { Sitio } from "@/lib/types";
import { carpetaConCatalogo, inyectarCatalogo, vistaPublica, type ProductoPublico } from "./tipos";
import { listarProductosPublicos, urlFotoCatalogo } from "./repo";

/** ¿La petición es de una página HTML? (sin extensión o .html) — para no consultar la base en cada asset. */
export function pideHtml(segmentos: readonly string[]): boolean {
  const ultimo = segmentos[segmentos.length - 1] ?? "";
  return !/\.[a-z0-9]+$/i.test(ultimo) || /\.html?$/i.test(ultimo);
}

/**
 * Productos visibles del catálogo para inyectar en el HTML del sitio, o null si el sitio no usa
 * catálogo. Si la base falla, devuelve null: la página sigue funcionando con sus fotos de muestra.
 */
export async function catalogoDelSitio(sitio: Sitio, segmentos: readonly string[]): Promise<ProductoPublico[] | null> {
  if (!sitio.prospecto_id || !carpetaConCatalogo(sitio.carpeta) || !pideHtml(segmentos)) return null;
  try {
    return vistaPublica(await listarProductosPublicos(sitio.prospecto_id), urlFotoCatalogo);
  } catch (e) {
    console.error("[catalogo] no se pudo leer para el sitio", e instanceof Error ? e.message : "");
    return null;
  }
}

export function conCatalogo(productos: ProductoPublico[] | null): (html: string) => string {
  return (html) => (productos ? inyectarCatalogo(html, productos) : html);
}
