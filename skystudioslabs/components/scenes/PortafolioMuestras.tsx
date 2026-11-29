"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { MUESTRAS, demoMuestra, funcionesDe, imagenMuestra, type Muestra } from "@/config/muestras";
import { linkWhatsApp } from "@/config/sitio";
import { useFranjaInfinita } from "./useFranjaInfinita";
import s from "./muestras.module.css";

const dos = (n: number) => String(n).padStart(2, "0");

function Tarjeta({ m, i, abrir, oculta }: { m: Muestra; i: number; abrir: (i: number) => void; oculta?: boolean }) {
  return (
    <li className={s.tarjeta} aria-hidden={oculta || undefined}>
      <button type="button" className={s.marco} onClick={() => abrir(i)} tabIndex={oculta ? -1 : undefined} aria-label={oculta ? undefined : `Ver la demo de ${m.nombre}, ${m.giro.toLowerCase()} (negocio ficticio)`}>
        <span className={s.barra} aria-hidden="true">
          <i />
          <i />
          <i />
          <span>Concepto de demostración</span>
        </span>
        <span className={s.captura}>
          <Image src={imagenMuestra(m.id)} alt="" draggable={false} width={1280} height={800} sizes="(max-width: 700px) 300px, 440px" loading="lazy" />
          <span className={s.play} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
            Ver demo
          </span>
        </span>
        <span className={s.pie}>
          <span className={s.num} aria-hidden="true">{dos(i + 1)}</span>
          <span className={s.giro}>{m.giro} · {m.ciudad}</span>
          <strong>{m.nombre}</strong>
          <span className={s.idea}>{m.idea}</span>
        </span>
      </button>
    </li>
  );
}

/** Pantalla de la demo: escritorio (1280×800 escalado) o teléfono (ancho real) según el espacio. */
function Pantalla({ m }: { m: Muestra }) {
  const caja = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setMedida({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const escritorio = medida ? medida.w >= 600 : true;
  const escala = medida && escritorio ? medida.w / 1280 : 1;
  return (
    <div ref={caja} className={`${s.pantalla} ${escritorio ? s.pantallaPc : s.pantallaTel}`}>
      {medida && (
        <iframe
          key={m.id}
          src={demoMuestra(m.id)}
          title={`Demostración animada de la página de ${m.nombre}`}
          tabIndex={-1}
          style={
            escritorio
              ? { width: 1280, height: 800, transform: `scale(${escala})` }
              : { width: medida.w, height: medida.h }
          }
        />
      )}
    </div>
  );
}

/** Proyectos de muestra (negocios ficticios): una franja que nunca se detiene y una ventana con la demo en movimiento. */
export function PortafolioMuestras() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [actual, setActual] = useState<number | null>(null);
  const pista = useRef<HTMLUListElement>(null);
  const zona = useRef<HTMLDivElement>(null);
  const pausada = useRef(false);
  useEffect(() => {
    pausada.current = actual !== null;
  }, [actual]);
  const [segundos, setSegundos] = useState(90);
  useEffect(() => {
    if (window.matchMedia("(max-width: 700px)").matches) setSegundos(70);
  }, []);
  useFranjaInfinita(pista, zona, { segundos, pausada });

  const abrir = useCallback((i: number) => {
    setActual(i);
    dialogo.current?.showModal();
  }, []);
  const cerrar = useCallback(() => dialogo.current?.close(), []);
  const mover = (d: number) => setActual((a) => (a === null ? 0 : (a + d + MUESTRAS.length) % MUESTRAS.length));

  const m = actual === null ? null : MUESTRAS[actual];

  return (
    <section className={s.muestras} aria-labelledby="muestras-titulo" id="muestras">
      <div className={s.encabezado}>
        <p className={s.ceja}>Proyectos de muestra</p>
        <h3 id="muestras-titulo" className="t-title">
          Así se puede ver <em className="hl">tu negocio</em>
        </h3>
        <p className="muted">
          Conceptos de demostración que diseñamos para negocios ficticios. Desliza la franja con el dedo y toca cualquiera para verlo funcionando:
          pedidos, citas, cotizaciones y WhatsApp.
        </p>
      </div>

      <div ref={zona} className={s.fila} data-pausa={actual !== null || undefined}>
        <ul ref={pista} className={s.pista}>
          {MUESTRAS.map((x, i) => (
            <Tarjeta key={x.id} m={x} i={i} abrir={abrir} />
          ))}
          {MUESTRAS.map((x, i) => (
            <Tarjeta key={`${x.id}-b`} m={x} i={i} abrir={abrir} oculta />
          ))}
        </ul>
      </div>

      <p className={s.cta}>
        <a className="btn btn-primary" href={linkWhatsApp("Hola, vi los proyectos de muestra y quiero un boceto gratis de mi página.")}>
          Quiero un boceto gratis
        </a>
      </p>

      <dialog
        ref={dialogo}
        className={s.visor}
        aria-labelledby="visor-titulo"
        onClose={() => setActual(null)}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
      >
        {m && (
          <div className={s.visorCaja}>
            <div className={s.visorDemo}>
              <div className={s.barra} aria-hidden="true">
                <i />
                <i />
                <i />
                <span>Demo en vivo · {m.nombre}</span>
              </div>
              <Pantalla m={m} />
            </div>
            <div className={s.visorInfo}>
              <p className={s.ceja}>
                {dos(actual! + 1)} / {dos(MUESTRAS.length)} · {m.giro}
              </p>
              <h4 id="visor-titulo" className="t-title">
                {m.nombre}
              </h4>
              <p className="muted">Concepto de demostración · negocio ficticio en {m.ciudad}.</p>
              <p className={s.visorSub}>Lo que hace esta página</p>
              <ol className={s.funciones}>
                {funcionesDe(m).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ol>
              <a className="btn btn-primary" href={linkWhatsApp(`Hola, vi la demo de ${m.giro.toLowerCase()} y quiero una página así para mi negocio.`)}>
                Quiero una página así
              </a>
              <div className={s.visorNav}>
                <button type="button" className="btn btn-ghost" onClick={() => mover(-1)} aria-label="Demo anterior">
                  ←
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => mover(1)} aria-label="Siguiente demo">
                  →
                </button>
              </div>
            </div>
            <button type="button" className={s.cerrar} onClick={cerrar} aria-label="Cerrar demo">
              ×
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
