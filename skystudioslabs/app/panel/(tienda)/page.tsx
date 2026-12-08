import Link from "next/link";
import { requerirTienda } from "@/lib/panel/tienda";
import { hoyMX } from "@/lib/crm/fechas";
import { listarVentas } from "@/lib/ventas/repo";
import {
  VISTAS,
  formatoMXN,
  porCanal,
  porMarca,
  porTalla,
  resumen,
  serie,
  topProductos,
  ventasDelPeriodo,
  type Comparacion,
  type Fila,
  type Venta,
  type Vista,
} from "@/lib/ventas/tipos";
import { GraficaVentas } from "@/components/panel/GraficaVentas";
import s from "../panel.module.css";

export const metadata = { title: "Resumen" };

const NOMBRE_VISTA: Record<Vista, { tab: string; periodo: string; anterior: string; grafica: string }> = {
  semana: { tab: "Semanal", periodo: "Esta semana", anterior: "la semana pasada", grafica: "Ventas por semana, últimas 12 semanas" },
  mes: { tab: "Mensual", periodo: "Este mes", anterior: "el mes pasado", grafica: "Ventas por mes, últimos 12 meses" },
  anio: { tab: "Anual", periodo: "Este año", anterior: "el año pasado", grafica: "Ventas por año, últimos 5 años" },
};

function Delta({ c, anterior }: { c: Comparacion; anterior: string }) {
  if (c.variacion == null) return <span className={s.delta}>{c.anterior.total > 0 ? "" : `Sin ventas ${anterior} para comparar`}</span>;
  const sube = c.variacion >= 0;
  return (
    <span className={`${s.delta} ${sube ? s.sube : s.baja}`}>
      {sube ? "▲" : "▼"} {Math.abs(c.variacion).toLocaleString("es-MX")}% vs. {anterior} al mismo día
    </span>
  );
}

function Ranking({ titulo, filas }: { titulo: string; filas: Fila[] }) {
  const max = Math.max(1, ...filas.map((f) => f.total));
  return (
    <section className={s.card} aria-label={titulo}>
      <h2 className={s.etiqueta}>{titulo}</h2>
      {filas.length === 0 ? (
        <p className={s.vacio}>Sin ventas en este periodo.</p>
      ) : (
        <ol className={s.ranking}>
          {filas.map((f) => (
            <li key={f.nombre} className={s.rankFila}>
              <div className={s.rankTexto}>
                <span>{f.nombre}</span>
                <span>
                  {formatoMXN(f.total)} <span className={s.muted}>· {f.piezas} pz</span>
                </span>
              </div>
              <div className={s.rankBarra} aria-hidden="true">
                <i style={{ width: `${(f.total / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default async function Resumen({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const t = await requerirTienda();
  const { vista: crudo } = await searchParams;
  const vista: Vista = (VISTAS as string[]).includes(crudo ?? "") ? (crudo as Vista) : "semana";
  const hoy = hoyMX();
  const nombres = NOMBRE_VISTA[vista];

  let ventas: Venta[];
  try {
    ventas = await listarVentas(t.prospectoId, `${Number(hoy.slice(0, 4)) - 4}-01-01`);
  } catch (e) {
    console.error("[panel] resumen no cargó", e instanceof Error ? e.name : "");
    return (
      <div className={s.card} role="alert">
        <p>No pudimos cargar tus números en este momento. Inténtalo en unos minutos.</p>
      </div>
    );
  }

  const c = resumen(ventas, hoy)[vista];
  const periodo = ventasDelPeriodo(ventas, hoy, vista);
  const ticket = c.ventas ? c.total / c.ventas : 0;

  return (
    <>
      <h1 className={s.titulo}>
        Resu<em>men</em>
      </h1>
      <nav className={s.vistas} aria-label="Periodo">
        {VISTAS.map((v) => (
          <Link key={v} href={v === "semana" ? "/panel" : `/panel?vista=${v}`} className={`${s.vista} ${v === vista ? s.vistaActiva : ""}`} aria-current={v === vista ? "page" : undefined}>
            {NOMBRE_VISTA[v].tab}
          </Link>
        ))}
      </nav>

      {ventas.length === 0 && (
        <section className={s.card}>
          <p>
            Aún no hay ventas registradas. Registra cada venta en <Link className={s.enlace} href="/panel/ventas">Ventas</Link> (toma unos segundos) y aquí verás tus números semanales, mensuales y anuales.
          </p>
        </section>
      )}

      <div className={s.kpis}>
        <div className={s.kpi}>
          <span className={s.etiqueta}>{nombres.periodo}</span>
          <span className={s.kpiValor}>{formatoMXN(c.total)}</span>
          <Delta c={c} anterior={nombres.anterior} />
        </div>
        <div className={s.kpi}>
          <span className={s.etiqueta}>Piezas vendidas</span>
          <span className={s.kpiValor}>{c.piezas.toLocaleString("es-MX")}</span>
          <span className={s.delta}>
            {c.anterior.piezas.toLocaleString("es-MX")} {nombres.anterior}
          </span>
        </div>
        <div className={s.kpi}>
          <span className={s.etiqueta}>Ticket promedio</span>
          <span className={s.kpiValor}>{formatoMXN(Math.round(ticket))}</span>
          <span className={s.delta}>
            {c.ventas} {c.ventas === 1 ? "venta" : "ventas"}
          </span>
        </div>
      </div>

      <section className={s.card} aria-label={nombres.grafica}>
        <h2 className={s.etiqueta}>{nombres.grafica}</h2>
        <GraficaVentas puntos={serie(ventas, hoy, vista)} titulo={nombres.grafica} />
      </section>

      <div className={s.dos}>
        <Ranking titulo={`Más vendidos · ${nombres.periodo.toLowerCase()}`} filas={topProductos(periodo)} />
        <Ranking titulo="Por marca" filas={porMarca(periodo)} />
        <Ranking titulo="Por canal" filas={porCanal(periodo)} />
        <Ranking titulo="Por talla" filas={porTalla(periodo)} />
      </div>
    </>
  );
}
