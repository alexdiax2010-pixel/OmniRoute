"use client";

import { useState } from "react";
import { formatoCorto, formatoMXN, topeEje, type Punto } from "@/lib/ventas/tipos";
import s from "@/app/panel/panel.module.css";

type Props = { puntos: Punto[]; titulo: string };

const W = 720;
const H = 260;
const M = { top: 12, right: 4, bottom: 4, left: 4 };

/** Barras de una sola serie (ventas en MXN por periodo), con tooltip y tabla accesible. */
export function GraficaVentas({ puntos, titulo }: Props) {
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(0, ...puntos.map((p) => p.total));
  const tope = topeEje(max);
  const ancho = W - M.left - M.right;
  const alto = H - M.top - M.bottom;
  const paso = ancho / puntos.length;
  const barra = Math.max(4, Math.min(36, paso * 0.56));
  const y = (v: number) => M.top + alto - (v / tope) * alto;
  const ticks = [0, tope / 2, tope];
  const sinDatos = max === 0;
  const p = activo != null ? puntos[activo] : null;

  return (
    <div className={s.graficaCaja}>
      <div className={s.plot}>
        <div className={s.ejeY} aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ top: `${(y(t) / H) * 100}%` }}>
              {formatoCorto(t)}
            </span>
          ))}
        </div>
        <div className={s.lienzo}>
          <svg
            className={s.grafica}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`${titulo}. Detalle en la tabla de abajo.`}
          >
            {ticks.map((t) => (
              <line
                key={t}
                className={s.rejilla}
                x1={M.left}
                x2={W - M.right}
                y1={y(t)}
                y2={y(t)}
              />
            ))}
            {puntos.map((pt, i) => {
              const cx = M.left + paso * i + paso / 2;
              const h = pt.total > 0 ? Math.max(2, (pt.total / tope) * alto) : 0;
              const x = cx - barra / 2;
              const top = M.top + alto - h;
              const r = Math.min(4, barra / 2, h);
              const d =
                h > 0
                  ? `M${x},${M.top + alto} V${top + r} Q${x},${top} ${x + r},${top} H${x + barra - r} Q${x + barra},${top} ${x + barra},${top + r} V${M.top + alto} Z`
                  : "";
              return (
                <g
                  key={pt.clave}
                  className={s.columna}
                  tabIndex={0}
                  aria-label={`${pt.detalle}: ${formatoMXN(pt.total)}, ${pt.piezas} piezas`}
                  onPointerEnter={() => setActivo(i)}
                  onPointerLeave={() => setActivo(null)}
                  onFocus={() => setActivo(i)}
                  onBlur={() => setActivo(null)}
                >
                  <rect
                    className={s.golpe}
                    x={M.left + paso * i}
                    y={M.top}
                    width={paso}
                    height={alto}
                  />
                  {d && <path className={`${s.barra} ${pt.actual ? s.barraActual : ""}`} d={d} />}
                </g>
              );
            })}
          </svg>
          {p && activo != null && (
            <div
              className={s.tip}
              style={{
                left: `${((M.left + paso * activo + paso / 2) / W) * 100}%`,
                top: `${(y(p.total) / H) * 100}%`,
              }}
              role="status"
            >
              <strong>{formatoMXN(p.total)}</strong>
              <span>{p.detalle}</span>
              <span>
                {p.piezas} {p.piezas === 1 ? "pieza" : "piezas"} · {p.ventas}{" "}
                {p.ventas === 1 ? "venta" : "ventas"}
              </span>
            </div>
          )}
          {sinDatos && <p className={s.sinDatos}>Sin ventas registradas en este periodo</p>}
        </div>
        <span />
        {/* Ejes en HTML: el texto conserva su tamaño aunque la gráfica se escale. */}
        <div
          className={s.ejeX}
          aria-hidden="true"
          style={{
            gridTemplateColumns: `repeat(${puntos.length}, 1fr)`,
          }}
        >
          {puntos.map((pt) => (
            <span key={pt.clave}>{pt.etiqueta}</span>
          ))}
        </div>
      </div>
      <details className={s.detalles}>
        <summary>Ver como tabla</summary>
        <div className={s.tablaCaja}>
          <table className={s.tabla}>
            <thead>
              <tr>
                <th scope="col">Periodo</th>
                <th scope="col" className={s.num}>
                  Ventas
                </th>
                <th scope="col" className={s.num}>
                  Piezas
                </th>
                <th scope="col" className={s.num}>
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {puntos.map((pt) => (
                <tr key={pt.clave}>
                  <td>{pt.detalle}</td>
                  <td className={s.num}>{pt.ventas}</td>
                  <td className={s.num}>{pt.piezas}</td>
                  <td className={s.num}>{formatoMXN(pt.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
