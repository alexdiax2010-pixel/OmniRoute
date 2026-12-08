import { requerirTienda } from "@/lib/panel/tienda";
import { hoyMX, sumarDias, fechaCorta } from "@/lib/crm/fechas";
import { listarProductos } from "@/lib/catalogo/repo";
import { listarVentas } from "@/lib/ventas/repo";
import { borrarVentaAccion } from "@/lib/ventas/acciones";
import { NOMBRE_CANAL, formatoMXN, totalVenta, type Venta } from "@/lib/ventas/tipos";
import { FormVenta, type OpcionProducto } from "@/components/panel/FormVenta";
import { BotonAccion } from "@/components/catalogo/BotonAccion";
import s from "../../panel.module.css";

export const metadata = { title: "Ventas" };

const MAX_LISTA = 150;

export default async function VentasPanel() {
  const t = await requerirTienda();
  const hoy = hoyMX();
  let opciones: OpcionProducto[] = [];
  try {
    opciones = (await listarProductos(t.prospectoId)).map((p) => ({ id: p.id, nombre: p.nombre, marca: p.marca, precio: p.precio, tallas: p.tallas }));
  } catch {
    opciones = []; // sin catálogo se puede escribir el producto a mano
  }
  let ventas: Venta[] | null = null;
  try {
    ventas = await listarVentas(t.prospectoId, sumarDias(hoy, -365));
  } catch (e) {
    console.error("[panel] ventas no cargaron", e instanceof Error ? e.name : "");
  }

  return (
    <>
      <h1 className={s.titulo}>
        Ven<em>tas</em>
      </h1>
      <section className={s.card} aria-labelledby="nueva-venta">
        <h2 id="nueva-venta" className={s.etiqueta}>
          Registrar venta
        </h2>
        <FormVenta productos={opciones} hoy={hoy} />
      </section>

      <section className={s.card} aria-labelledby="historial">
        <h2 id="historial" className={s.etiqueta}>
          Últimas ventas
        </h2>
        {ventas === null ? (
          <p className={s.error} role="alert">
            No pudimos cargar tus ventas. Inténtalo en unos minutos.
          </p>
        ) : ventas.length === 0 ? (
          <p className={s.vacio}>Todavía no hay ventas registradas. La primera que agregues aparece aquí y en el resumen.</p>
        ) : (
          <div className={s.tablaCaja}>
            <table className={s.tabla}>
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Producto</th>
                  <th scope="col">Talla</th>
                  <th scope="col" className={s.num}>
                    Piezas
                  </th>
                  <th scope="col" className={s.num}>
                    Total
                  </th>
                  <th scope="col">Canal</th>
                  <th scope="col">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ventas.slice(0, MAX_LISTA).map((v) => (
                  <tr key={v.id}>
                    <td>{fechaCorta(v.fecha)}</td>
                    <td>
                      {v.descripcion}
                      {v.marca && <span className={s.muted}> · {v.marca}</span>}
                    </td>
                    <td>{v.talla || "—"}</td>
                    <td className={s.num}>{v.cantidad}</td>
                    <td className={s.num}>{formatoMXN(totalVenta(v))}</td>
                    <td>{NOMBRE_CANAL[v.canal]}</td>
                    <td>
                      <BotonAccion accion={borrarVentaAccion} id={v.id} texto="Borrar" peligro confirmar="¿Borrar esta venta? Se quita del resumen." />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ventas.length > MAX_LISTA && <p className={s.muted}>Mostrando las {MAX_LISTA} más recientes.</p>}
          </div>
        )}
      </section>
    </>
  );
}
