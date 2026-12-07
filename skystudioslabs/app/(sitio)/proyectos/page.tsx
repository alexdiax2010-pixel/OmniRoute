import type { Metadata } from "next";
import { MUESTRAS } from "@/config/muestras";
import { linkWhatsApp } from "@/config/sitio";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";
import { Cortina } from "@/components/proyectos/Cortina";
import { Galeria } from "@/components/proyectos/Galeria";
import { Letras } from "@/components/proyectos/Letras";
import s from "@/components/proyectos/proyectos.module.css";

const TITULO = "Proyectos de muestra: páginas web para negocios";
const DESCRIPCION =
  "Conceptos de demostración de páginas web para taquerías, dentistas, barberías, talleres y más: menú y pedidos, citas en línea y cotizaciones por WhatsApp.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: alternatesPara("/proyectos"),
  ...compartirPara("/proyectos", `${TITULO} | Sky Studios Labs`, DESCRIPCION),
};

export default function ProyectosPage() {
  return (
    <>
      <Cortina />
      <section className={s.hero} aria-labelledby="proyectos-titulo">
        <div className={`container ${s.heroTexto}`}>
          <p className={s.mono}>Proyectos de muestra</p>
          <h1 id="proyectos-titulo" className="t-title">
            Así se ven las páginas que <em>hacemos</em>
          </h1>
          <p className="muted">
            {MUESTRAS.length} conceptos de demostración para negocios ficticios de todo México. Abre cualquiera para verlo funcionando: pedidos,
            citas, cotizaciones y WhatsApp.
          </p>
        </div>
        <Letras />
      </section>

      <Galeria />

      <section className={s.cierre} aria-labelledby="cierre-titulo">
        <div className={`container ${s.cierreCaja}`}>
          <p className={s.mono}>Tu negocio, el siguiente</p>
          <h2 id="cierre-titulo" className="t-title">
            ¿Quieres ver el <em>tuyo</em> así?
          </h2>
          <p className="muted">Te mandamos un boceto gratis de tu página, con tu nombre, tus productos y tu WhatsApp.</p>
          <a className="btn btn-primary" href={linkWhatsApp("Hola, vi los proyectos de muestra y quiero un boceto gratis de mi página.")}>
            Quiero un boceto gratis
          </a>
        </div>
      </section>
    </>
  );
}
