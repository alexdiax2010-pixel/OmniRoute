import Link from "next/link";
import { notFound } from "next/navigation";
import { requerirAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/data";
import { listarProductos } from "@/lib/catalogo/repo";
import { sitioConCatalogo, urlSitio } from "@/lib/catalogo/sitio";
import { PanelCatalogo } from "@/components/catalogo/PanelCatalogo";
import s from "../../../admin.module.css";

export const metadata = { title: "Catálogo" };

/** El admin administra el catálogo de un cliente (mismo panel que ve el cliente en su portal). */
export default async function CatalogoAdmin({ params }: { params: Promise<{ id: string }> }) {
  await requerirAdmin();
  const { id } = await params;
  const repo = await getRepo();
  const p = await repo.obtenerProspecto(decodeURIComponent(id));
  if (!p) notFound();
  const sitio = sitioConCatalogo(await repo.listarSitios(), p.id);
  const productos = await listarProductos(p.id);
  return (
    <>
      <p>
        <Link href={`/admin/prospectos/${encodeURIComponent(p.id)}`}>← {p.nombre}</Link>
      </p>
      <h1 className={s.titulo}>Catálogo · {p.nombre}</h1>
      {!sitio && <p className={s.aviso}>Este cliente no tiene una página con catálogo activa. Puedes cargar productos, pero no se verán hasta que la tenga.</p>}
      <PanelCatalogo productos={productos} prospectoId={p.id} paginaUrl={sitio ? urlSitio(sitio) : null} />
    </>
  );
}
