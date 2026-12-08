import "server-only";
import { getRepo, supabaseConfigurado } from "@/lib/data";
import type { Sitio } from "@/lib/types";

/**
 * Lecturas mínimas del panel, SIEMPRE acotadas al prospecto de la sesión. Con Supabase usan la
 * service role (la tienda puede haber entrado con contraseña, sin sesión de Supabase).
 */
export async function sitiosDeTienda(prospectoId: string): Promise<Sitio[]> {
  if (!supabaseConfigurado()) return (await (await getRepo()).listarSitios()).filter((s) => s.prospecto_id === prospectoId);
  const { clienteServicio } = await import("@/lib/supabase/servidor");
  const { deSitio } = await import("@/lib/data/supabase");
  const { data, error } = await clienteServicio().from("sitios").select("*").eq("prospecto_id", prospectoId);
  if (error) throw new Error("panel: sitios no cargaron");
  return (data ?? []).map(deSitio);
}

export async function nombreDeTienda(prospectoId: string): Promise<string | null> {
  if (!supabaseConfigurado()) return (await (await getRepo()).obtenerProspecto(prospectoId))?.nombre ?? null;
  const { clienteServicio } = await import("@/lib/supabase/servidor");
  const { data } = await clienteServicio().from("prospectos").select("nombre").eq("id", prospectoId).maybeSingle();
  return data?.nombre ? String(data.nombre) : null;
}
