import { ULTIMA_ACTUALIZACION_LEGAL } from "@/config/legal";
import s from "./legal.module.css";

/** Marco común de las páginas legales (aviso de privacidad, términos). */
export function PaginaLegal({ ceja, titulo, children }: { ceja: string; titulo: string; children: React.ReactNode }) {
  return (
    <article className={`container ${s.legal}`}>
      <div className={s.cuerpo}>
        <p className={s.ceja}>{ceja}</p>
        <h1 className="t-title">{titulo}</h1>
        {children}
        <p className={s.fecha}>Última actualización: {ULTIMA_ACTUALIZACION_LEGAL}.</p>
      </div>
    </article>
  );
}

/** Muestra el valor o, si aún es un marcador tipo "[MI_CORREO]", el marcador resaltado. */
export function Dato({ valor }: { valor: string }) {
  if (/^\[.*\]$/.test(valor)) return <span className="placeholder">{valor}</span>;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return <a href={`mailto:${valor}`}>{valor}</a>;
  return <>{valor}</>;
}
