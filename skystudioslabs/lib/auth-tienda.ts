import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { firmarToken, verificarToken } from "@/lib/auth-token";
import { secretoFirma } from "@/lib/auth-codigo";
import { accesoDeProspecto } from "@/lib/panel/accesos";

/**
 * Sesión de TIENDA con usuario y contraseña (panel /panel, sin correo).
 *  - Cookie firmada `sky_sesion` (HMAC con SKY_SECRET), 30 días, con m="tienda", el prospecto y la
 *    versión del acceso. Si el admin cambia la contraseña o quita el acceso, la sesión deja de valer.
 *  - No hay sesión de Supabase: el servidor usa la service role y CADA consulta filtra por el
 *    prospecto de la sesión (catálogo, ventas, panel). El portal normal no se abre con esta sesión.
 */

export const COOKIE_SESION = "sky_sesion";
export const DURACION_SESION_TIENDA_MS = 30 * 24 * 60 * 60 * 1000;

export async function crearSesionTienda(prospectoId: string, usuario: string, version: number): Promise<void> {
  const token = firmarToken({ k: "sesion", e: usuario, r: "cliente", p: prospectoId, m: "tienda", v: version }, secretoFirma(), DURACION_SESION_TIENDA_MS);
  (await cookies()).set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(DURACION_SESION_TIENDA_MS / 1000),
  });
}

/** La tienda de la sesión con contraseña, o null. Comprueba contra la base que el acceso siga vigente. */
export const tiendaPorClave = cache(async (): Promise<{ prospectoId: string; usuario: string } | null> => {
  let token: string | undefined;
  try {
    token = (await cookies()).get(COOKIE_SESION)?.value;
  } catch {
    return null; // fuera de una petición
  }
  const p = verificarToken(token, secretoFirma(), "sesion");
  if (!p || p.m !== "tienda" || p.r !== "cliente" || !p.p || typeof p.v !== "number") return null;
  try {
    const a = await accesoDeProspecto(p.p);
    if (!a || a.usuario !== p.e || a.version !== p.v) return null;
  } catch {
    return null;
  }
  return { prospectoId: p.p, usuario: p.e };
});

/** ¿El servidor debe usar la service role? (admin con código o tienda con contraseña; ambos sin sesión de Supabase). */
export async function sinSesionSupabase(): Promise<boolean> {
  const { adminPorCodigo } = await import("@/lib/auth-codigo");
  return Boolean((await adminPorCodigo()) || (await tiendaPorClave()));
}
