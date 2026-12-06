import type { Metadata } from "next";
import Link from "next/link";
import { LogoSol } from "@/components/chrome/LogoSol";
import { linkWhatsApp } from "@/config/sitio";
import s from "./no-encontrada.module.css";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false, follow: true } };

/** 404 con la marca: explica qué pasó y ofrece a dónde ir (inicio, servicios o WhatsApp). */
export default function NoEncontrada() {
  return (
    <main className={s.pagina} id="contenido">
      <div className={`glow glow--ember glow--breathe ${s.brillo}`} aria-hidden="true" />
      <Link href="/" className={s.marca} aria-label="Sky Studios Labs, ir al inicio">
        <LogoSol className={s.sol} />
        <span aria-hidden="true">SKY STUDIOS LABS</span>
      </Link>
      <p className={`t-display ${s.cifra}`} aria-hidden="true">
        404
      </p>
      <h1 className="t-title">
        Esta página <em className="hl">no existe</em>
      </h1>
      <p className="muted">Puede que el enlace esté mal escrito o que la página se haya movido. Te dejamos por dónde seguir:</p>
      <div className={s.botones}>
        <Link href="/" className="btn btn-primary">
          Ir al inicio
        </Link>
        <Link href="/paginas-web-mexico" className="btn btn-ghost">
          Ver servicios
        </Link>
        <a href={linkWhatsApp("Hola, entré a su página y no encontré lo que buscaba.")} className="btn btn-wa" target="_blank" rel="noopener noreferrer">
          Escríbenos por WhatsApp
        </a>
      </div>
    </main>
  );
}
