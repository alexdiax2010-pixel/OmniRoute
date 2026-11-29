import Image from "next/image";
import { MUESTRAS, imagenMuestra, type Muestra } from "@/config/muestras";
import { linkWhatsApp } from "@/config/sitio";
import s from "./muestras.module.css";

function Tarjeta({ m, oculta }: { m: Muestra; oculta?: boolean }) {
  return (
    <li className={s.tarjeta} aria-hidden={oculta || undefined}>
      <figure className={s.marco}>
        <div className={s.barra} aria-hidden="true">
          <i />
          <i />
          <i />
          <span>Concepto de demostración</span>
        </div>
        <div className={s.captura}>
          <Image
            src={imagenMuestra(m.id)}
            alt={oculta ? "" : `Diseño de demostración de página web para ${m.nombre} (${m.giro.toLowerCase()}, negocio ficticio)`}
            width={1280}
            height={800}
            sizes="(max-width: 700px) 300px, 440px"
            loading="lazy"
          />
        </div>
        <figcaption className={s.pie}>
          <span className={s.giro}>{m.giro}</span>
          <strong>{m.nombre}</strong>
          <span className={s.idea}>{m.idea}</span>
        </figcaption>
      </figure>
    </li>
  );
}

/** Una fila que se desplaza sola de lado (CSS). La lista va duplicada para que el ciclo no se note. */
function Fila({ lista, reversa }: { lista: Muestra[]; reversa?: boolean }) {
  return (
    <div className={`${s.fila} ${reversa ? s.reversa : ""}`}>
      <ul className={s.pista}>
        {lista.map((m) => (
          <Tarjeta key={m.id} m={m} />
        ))}
        {lista.map((m) => (
          <Tarjeta key={`${m.id}-b`} m={m} oculta />
        ))}
      </ul>
    </div>
  );
}

/** Proyectos de muestra (negocios ficticios), claramente rotulados como conceptos de demostración. */
export function PortafolioMuestras() {
  const mitad = Math.ceil(MUESTRAS.length / 2);
  const filaA = MUESTRAS;
  const filaB = [...MUESTRAS.slice(mitad), ...MUESTRAS.slice(0, mitad)].reverse();
  return (
    <section className={s.muestras} aria-labelledby="muestras-titulo" id="muestras">
      <div className={s.encabezado}>
        <p className={s.ceja}>Proyectos de muestra</p>
        <h3 id="muestras-titulo" className="t-title">
          Así se puede ver <em className="hl">tu negocio</em>
        </h3>
        <p className="muted">
          Conceptos de demostración que diseñamos para negocios ficticios. Cada giro tiene su estilo, y el tuyo lo hacemos a la
          medida.
        </p>
      </div>
      <Fila lista={filaA} />
      <Fila lista={filaB} reversa />
      <p className={s.cta}>
        <a className="btn btn-primary" href={linkWhatsApp("Hola, vi los proyectos de muestra y quiero un boceto gratis de mi página.")}>
          Quiero un boceto gratis así
        </a>
      </p>
    </section>
  );
}
