import type { Metadata } from "next";
import Link from "next/link";
import { CURSOS } from "@/config/cursos";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";
import { Hl } from "@/components/seo/Hl";
import { TarjetaCurso, TarjetaProxima } from "@/components/cursos/TarjetaCurso";
import seo from "@/components/seo/seo.module.css";
import s from "@/components/cursos/cursos.module.css";

const TITULO = "Cursos de IA, contenido y ventas | Sky Studios Labs";
const DESCRIPCION =
  "Cursos de Sky Studios Labs: aprende a crear contenido con inteligencia artificial sin mostrar tu cara y a vender servicios a negocios locales.";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRIPCION,
  alternates: alternatesPara("/cursos"),
  ...compartirPara("/cursos", TITULO, DESCRIPCION),
};

export default function CursosPage() {
  return (
    <>
      <section className={s.hero} aria-labelledby="cursos-titulo">
        <div className={`glow glow--ember glow--breathe ${s.heroGlow}`} aria-hidden="true" />
        <div className="container">
          <nav aria-label="Migas de pan" className={seo.migas}>
            <ol>
              <li>
                <Link href="/">Inicio</Link>
              </li>
              <li aria-current="page">Cursos</li>
            </ol>
          </nav>
          <div className={s.heroTexto} style={{ marginTop: 24 }}>
            <p className={seo.antetitulo}>Sky Studios Labs Academy</p>
            <h1 className={`t-display ${seo.h1}`} id="cursos-titulo">
              <Hl texto="Aprende lo que *nosotros* hacemos" />
            </h1>
            <p className={seo.intro}>
              Lo que usamos todos los días para hacer crecer negocios, ahora en cursos prácticos:
              contenido con IA, redes y cómo vender tus servicios.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-label="Cursos disponibles">
        <div className="container">
          <ul className={s.tarjetas}>
            {CURSOS.map((c) => (
              <li key={c.slug}>
                <TarjetaCurso curso={c} />
              </li>
            ))}
            <li>
              <TarjetaProxima />
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
