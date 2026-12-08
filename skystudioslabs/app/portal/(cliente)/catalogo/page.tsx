import Link from "next/link";
import { requerirCliente } from "@/lib/auth";
import { getRepo } from "@/lib/data";
import { listarProductos } from "@/lib/catalogo/repo";
import { sitioConCatalogo, urlSitio } from "@/lib/catalogo/sitio";
import { PanelCatalogo } from "@/components/catalogo/PanelCatalogo";
import s from "../../portal.module.css";

export const metadata = { title: "Mi catálogo" };

/** Panel del catálogo del cliente. El prospecto SIEMPRE sale de la sesión. */
export default async function Catalogo() {
  const sesion = await requerirCliente();
  const sitio = sitioConCatalogo(await (await getRepo()).listarSitios(), sesion.prospectoId);
  if (!sitio) {
    return (
      <div className={s.card} role="alert">
        <p>Tu página todavía no tiene catálogo. Si lo necesitas, escríbenos por WhatsApp.</p>
        <Link className={s.enlace} href="/portal">
          Volver a mi portal
        </Link>
      </div>
    );
  }
  let productos;
  try {
    productos = await listarProductos(sesion.prospectoId);
  } catch (e) {
    console.error("[portal] catálogo no cargó", e instanceof Error ? e.message : "");
    return (
      <div className={s.card} role="alert">
        <p>No pudimos cargar tu catálogo en este momento. Inténtalo en unos minutos.</p>
      </div>
    );
  }
  return (
    <>
      <p>
        <Link className={s.enlace} href="/portal">
          ← Mi portal
        </Link>
      </p>
      <h1 className={s.titulo}>
        Tu <em>catálogo</em>
      </h1>
      <p className={s.muted}>Lo que agregues aquí aparece en tu página en menos de un minuto. Los productos ocultos no se muestran.</p>
      <PanelCatalogo productos={productos} paginaUrl={urlSitio(sitio)} />
    </>
  );
}
