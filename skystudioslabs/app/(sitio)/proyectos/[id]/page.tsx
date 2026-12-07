import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MUESTRAS, funcionesDe, imagenMuestra } from "@/config/muestras";
import { linkWhatsApp } from "@/config/sitio";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";
import { Cortina, EnlaceCortina } from "@/components/proyectos/Cortina";
import { PantallaDemo } from "@/components/proyectos/PantallaDemo";
import { TIPOS, dos } from "@/components/proyectos/datos";
import s from "@/components/proyectos/detalle.module.css";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return MUESTRAS.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const m = MUESTRAS.find((x) => x.id === id);
  if (!m) return {};
  const titulo = `${m.nombre}: página web de ${m.giro.toLowerCase()} (proyecto de muestra)`;
  const descripcion = `Concepto de demostración de una página web para ${m.giro.toLowerCase()} en ${m.ciudad}: ${m.idea.toLowerCase()}. Negocio ficticio.`;
  const ruta = `/proyectos/${m.id}`;
  return { title: titulo, description: descripcion, alternates: alternatesPara(ruta), ...compartirPara(ruta, `${titulo} | Sky Studios Labs`, descripcion) };
}

export default async function ProyectoPage({ params }: Props) {
  const { id } = await params;
  const i = MUESTRAS.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const m = MUESTRAS[i];
  const anterior = MUESTRAS[(i - 1 + MUESTRAS.length) % MUESTRAS.length];
  const siguiente = MUESTRAS[(i + 1) % MUESTRAS.length];

  const datos: [string, string][] = [
    ["Proyecto", `${dos(i + 1)} / ${dos(MUESTRAS.length)}`],
    ["Giro", m.giro],
    ["Ciudad", m.ciudad],
    ["Tipo de página", TIPOS[m.tipo]],
    ["La idea", m.idea],
    ["Estado", "Concepto de demostración · negocio ficticio"],
  ];

  return (
    <div className={s.detalle}>
      <Cortina />
      <div className={s.arriba}>
        <EnlaceCortina href="/proyectos" className={s.pastilla}>
          ← Todos los proyectos
        </EnlaceCortina>
      </div>

      <aside className={s.info} aria-labelledby="proyecto-titulo">
        <p className={s.mono}>Información del proyecto</p>
        <h1 id="proyecto-titulo" className="t-title">
          {m.nombre}
        </h1>
        <dl className={s.datos}>
          {datos.map(([k, v]) => (
            <div key={k}>
              <dt>{k}:</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className={s.mono}>Lo que hace esta página</p>
          <ol className={s.funciones}>
            {funcionesDe(m).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
        </div>
        <a className="btn btn-primary" href={linkWhatsApp(`Hola, vi la demo de ${m.giro.toLowerCase()} y quiero una página así para mi negocio.`)}>
          Quiero una página así
        </a>

        <nav className={s.navegar} aria-label="Otros proyectos">
          <EnlaceCortina href="/proyectos" className={s.pastilla}>
            Todos
          </EnlaceCortina>
          <div className={s.miniaturas}>
            {[
              { x: anterior, t: "Proyecto anterior" },
              { x: siguiente, t: "Proyecto siguiente" },
            ].map(({ x, t }) => (
              <EnlaceCortina key={t} href={`/proyectos/${x.id}`} className={s.mini} aria-label={`${t}: ${x.nombre}`}>
                <Image src={imagenMuestra(x.id)} alt="" width={1280} height={800} sizes="96px" />
              </EnlaceCortina>
            ))}
          </div>
        </nav>
      </aside>

      <div className={s.escenario}>
        <div className={s.ventana}>
          <div className={s.barra} aria-hidden="true">
            <i />
            <i />
            <i />
            <span>Demo en vivo · {m.nombre}</span>
          </div>
          <PantallaDemo m={m} />
        </div>
      </div>
    </div>
  );
}
