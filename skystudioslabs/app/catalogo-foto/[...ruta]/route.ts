import { leerFotoLocal } from "@/lib/catalogo/repo";

export const runtime = "nodejs";

/** SOLO modo local (desarrollo/pruebas): sirve fotos del catálogo. Con Supabase responde 404 (las sirve el bucket público). */
export async function GET(_req: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  const { ruta } = await params;
  const foto = await leerFotoLocal(ruta.join("/"));
  if (!foto) return new Response("No encontrado", { status: 404 });
  return new Response(new Uint8Array(foto.bytes), { headers: { "content-type": foto.tipo, "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
}
