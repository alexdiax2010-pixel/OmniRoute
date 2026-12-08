import { requerirTienda } from "@/lib/panel/tienda";
import { listarProductos } from "@/lib/catalogo/repo";
import { PanelCatalogo } from "@/components/catalogo/PanelCatalogo";
import s from "../../panel.module.css";

export const metadata = { title: "Catálogo" };

export default async function CatalogoPanel() {
  const t = await requerirTienda();
  let productos;
  try {
    productos = await listarProductos(t.prospectoId);
  } catch (e) {
    console.error("[panel] catálogo no cargó", e instanceof Error ? e.name : "");
    return (
      <div className={s.card} role="alert">
        <p>No pudimos cargar el catálogo en este momento. Inténtalo en unos minutos.</p>
      </div>
    );
  }
  return (
    <>
      <h1 className={s.titulo}>
        Catá<em>logo</em>
      </h1>
      <p className={s.muted}>Lo que agregues aquí aparece en tu página en menos de un minuto. Los productos ocultos no se muestran.</p>
      <PanelCatalogo productos={productos} paginaUrl={t.paginaUrl} />
    </>
  );
}
