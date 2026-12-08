import type { NextRequest } from "next/server";
import { cerrarSesion } from "@/lib/auth";
import { redireccionRelativa } from "@/lib/redireccion";

/** Cerrar sesión (POST para evitar logout por enlaces/prefetch). */
export async function POST(request: NextRequest) {
  await cerrarSesion();
  const form = await request.formData().catch(() => null);
  const a = form?.get("a");
  const destino = a === "panel" ? "/panel/login" : a === "portal" ? "/portal/login" : "/admin/login";
  return redireccionRelativa(destino, 303);
}
