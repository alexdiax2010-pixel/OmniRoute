"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { MUESTRAS, imagenMuestra, type TipoMuestra } from "@/config/muestras";
import { EnlaceCortina } from "./Cortina";
import { FILTROS, dos } from "./datos";
import s from "./proyectos.module.css";

/** Forma de cada tarjeta, en orden: arma filas de 12 columnas con alturas distintas (rejilla editorial). */
const FORMAS = ["ancha", "alta", "normal", "normal", "normal", "ancha", "alta", "ancha", "normal", "ancha", "ancha"] as const;

/**
 * Rejilla de proyectos al estilo galería fotográfica: al pasar el cursor por uno, los demás se
 * vuelven solo marcos; una etiqueta "Ver proyecto" sigue al cursor; al abrir, barre la cortina.
 */
export function Galeria() {
  const [filtro, setFiltro] = useState<TipoMuestra | "todos">("todos");
  const etiqueta = useRef<HTMLSpanElement>(null);

  const visibles = MUESTRAS.map((m, i) => ({ m, n: i + 1 })).filter(({ m }) => filtro === "todos" || m.tipo === filtro);

  const mover = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !etiqueta.current) return;
    etiqueta.current.style.transform = `translate3d(${e.clientX + 18}px, ${e.clientY + 18}px, 0)`;
  };

  return (
    <section className={s.galeria} aria-labelledby="galeria-titulo">
      <div className={s.filtros} role="group" aria-label="Filtrar proyectos por tipo de página">
        {FILTROS.map((f) => (
          <button key={f.valor} type="button" className={s.pastilla} aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)}>
            {f.texto}
          </button>
        ))}
      </div>

      <div className={`container ${s.galeriaCaja}`}>
        <h2 id="galeria-titulo" className={s.mono}>
          Todos los proyectos <span className={s.cuenta}>({dos(visibles.length)})</span>
        </h2>

        <ul className={s.rejilla} onPointerMove={mover} key={filtro}>
          {visibles.map(({ m, n }, i) => (
            <li key={m.id} className={s.item} data-forma={FORMAS[(n - 1) % FORMAS.length]} style={{ "--i": i } as React.CSSProperties}>
              <EnlaceCortina href={`/proyectos/${m.id}`} className={s.tarjeta} aria-label={`${m.nombre}, ${m.giro.toLowerCase()} en ${m.ciudad} (negocio ficticio): ver proyecto`}>
                <span className={s.media}>
                  <Image src={imagenMuestra(m.id)} alt="" width={1280} height={800} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 600px" draggable={false} />
                </span>
                <span className={s.pie}>
                  <span className={s.mono}>
                    {dos(n)} — {m.giro} · {m.ciudad}
                  </span>
                  <span className={s.nombre}>{m.nombre}</span>
                </span>
              </EnlaceCortina>
            </li>
          ))}
        </ul>
      </div>

      <span ref={etiqueta} className={s.etiqueta} aria-hidden="true">
        Ver proyecto
      </span>
    </section>
  );
}
