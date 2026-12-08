import { alternarDisponible, borrarProductoAccion } from "@/lib/catalogo/acciones";
import { formatoPrecio, NOMBRE_LINEA, type Producto } from "@/lib/catalogo/tipos";
import { urlFotoCatalogo } from "@/lib/catalogo/repo";
import { FormProducto } from "./FormProducto";
import { BotonAccion } from "./BotonAccion";
import s from "./catalogo.module.css";

type Props = {
  productos: Producto[];
  /** Solo en el CRM (admin): id del prospecto dueño del catálogo. */
  prospectoId?: string;
  paginaUrl?: string | null;
};

/** Panel del catálogo: agregar, editar, ocultar y eliminar productos. Sirve al portal y al CRM. */
export function PanelCatalogo({ productos, prospectoId, paginaUrl }: Props) {
  const marcas = Array.from(new Set(productos.map((p) => p.marca).filter(Boolean))).sort();
  const visibles = productos.filter((p) => p.disponible).length;

  return (
    <div className={s.panel}>
      <section className={s.card} aria-labelledby="nuevo-producto">
        <h2 id="nuevo-producto" className={s.etiqueta}>
          Agregar producto
        </h2>
        <FormProducto prospectoId={prospectoId} marcas={marcas} />
      </section>

      <section className={s.card} aria-labelledby="productos">
        <div className={s.cabeza}>
          <h2 id="productos" className={s.etiqueta}>
            Tus productos ({productos.length})
          </h2>
          <p className={s.muted}>
            {visibles} visibles en la página
            {paginaUrl && (
              <>
                {" · "}
                <a href={paginaUrl} target="_blank" rel="noopener noreferrer">
                  Ver página
                </a>
              </>
            )}
          </p>
        </div>

        {productos.length === 0 ? (
          <div className={s.vacio}>
            <p className={s.muted}>Aún no hay productos. Mientras tanto, la página muestra fotos de muestra.</p>
          </div>
        ) : (
          <ul className={s.lista}>
            {productos.map((p) => {
              const foto = p.foto ? urlFotoCatalogo(p.foto) : null;
              return (
                <li key={p.id} className={s.item}>
                  <div className={s.itemFila}>
                    {foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className={s.miniatura} src={foto} alt="" loading="lazy" />
                    ) : (
                      <div className={s.sinFoto}>Sin foto</div>
                    )}
                    <div className={s.itemInfo}>
                      <p className={s.itemNombre}>{p.nombre}</p>
                      <p className={s.itemMeta}>
                        {[p.marca, NOMBRE_LINEA[p.linea], formatoPrecio(p.precio)].filter(Boolean).join(" · ")}
                      </p>
                      {p.tallas.length > 0 && <p className={s.itemMeta}>Tallas: {p.tallas.join(", ")}</p>}
                      <div className={s.acciones}>
                        {!p.disponible && <span className={s.badgeOculto}>Oculto</span>}
                        <BotonAccion accion={alternarDisponible} id={p.id} prospectoId={prospectoId} texto={p.disponible ? "Ocultar" : "Mostrar"} />
                        <BotonAccion
                          accion={borrarProductoAccion}
                          id={p.id}
                          prospectoId={prospectoId}
                          texto="Eliminar"
                          peligro
                          confirmar={`¿Eliminar "${p.nombre}"? No se puede deshacer.`}
                        />
                      </div>
                    </div>
                  </div>
                  <details className={s.editar}>
                    <summary>Editar</summary>
                    <div className={s.editarCuerpo}>
                      <FormProducto producto={p} fotoUrl={foto} prospectoId={prospectoId} marcas={marcas} />
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
