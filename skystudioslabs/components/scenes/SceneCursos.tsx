import Link from "next/link";
import { CURSOS } from "@/config/cursos";
import { TarjetaCurso, TarjetaProxima } from "@/components/cursos/TarjetaCurso";
import c from "@/components/cursos/cursos.module.css";
import s from "./scenes.module.css";

/** Escena del home que reemplaza a "Precios": presenta la sección de cursos. Usa la animación de tarjetas (data-plan). */
export function SceneCursos() {
  return (
    <section
      data-scene="cursos"
      id="cursos"
      className={s.scene}
      aria-labelledby="cursos-home-titulo"
    >
      <div data-stage className={s.stage}>
        <div data-cam className={s.camera}>
          <div className={s.bg} aria-hidden="true">
            <div data-glow className={`glow glow--ember glow--breathe ${s.glowB}`} />
          </div>
          <div className={s.inner}>
            <p className={`t-body ${s.label}`} data-anim>
              Cursos
            </p>
            <h2 id="cursos-home-titulo" className="t-title" data-split>
              Aprende lo que <em className="hl">nosotros</em> hacemos
            </h2>
            <p className="muted" data-anim style={{ marginTop: 16 }}>
              Contenido con IA y ventas a negocios locales, explicado paso a paso por Pixel.{" "}
              <Link href="/cursos">Ver todos los cursos</Link>
            </p>
            <ul className={c.tarjetas} style={{ marginTop: 32 }}>
              {CURSOS.map((curso) => (
                <li key={curso.slug}>
                  <TarjetaCurso curso={curso} dataPlan />
                </li>
              ))}
              <li>
                <TarjetaProxima dataPlan />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
