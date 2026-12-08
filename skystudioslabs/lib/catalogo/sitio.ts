import type { Sitio } from "@/lib/types";
import { carpetaConCatalogo } from "./tipos";
import { urlCliente, urlPropuesta } from "@/lib/crm/enlaces";

/** El sitio con catálogo de un prospecto (prefiere el sitio de cliente activo sobre la propuesta). */
export function sitioConCatalogo(sitios: Sitio[], prospectoId: string): Sitio | null {
  const suyos = sitios.filter((x) => x.prospecto_id === prospectoId && x.activo && carpetaConCatalogo(x.carpeta));
  return suyos.find((x) => x.tipo === "cliente") ?? suyos[0] ?? null;
}

export function urlSitio(sitio: Sitio): string {
  if (sitio.dominio_propio) return `https://${sitio.dominio_propio}`;
  return sitio.tipo === "propuesta" ? urlPropuesta(sitio.slug) : urlCliente(sitio.slug);
}
