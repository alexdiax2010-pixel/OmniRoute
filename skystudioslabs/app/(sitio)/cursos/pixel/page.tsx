import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CURSO_PIXEL as C, formatoMXN, linkApartar } from "@/config/cursos";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";
import { Hl } from "@/components/seo/Hl";
import { Encabezado } from "@/components/seo/Encabezado";
import { FAQ } from "@/components/seo/FAQ";
import { WhatsAppCTA } from "@/components/seo/WhatsAppCTA";
import { IconoWhatsApp } from "@/components/chrome/IconoWhatsApp";
import seo from "@/components/seo/seo.module.css";
import s from "@/components/cursos/cursos.module.css";

const RUTA = `/cursos/${C.slug}`;
const TITULO = "Curso de Pixel: crea contenido con IA y véndelo a negocios | Sky Studios Labs";
const DESCRIPCION =
  "Preventa del Curso de Pixel: aprende a crear Reels, TikToks y Shorts con IA sin mostrar tu cara y a vender ese servicio a negocios locales por WhatsApp y llamada.";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRIPCION,
  alternates: alternatesPara(RUTA),
  ...compartirPara(RUTA, TITULO, DESCRIPCION),
};

const POR_QUE = [
  {
    t: "El video corto manda",
    d: "Reels, TikToks y Shorts son de lo que más se consume en el celular todos los días.",
  },
  {
    t: "La IA lo hace fácil",
    d: "Ya puedes crear guiones, imágenes y voces sin equipo caro ni salir a cámara.",
  },
  {
    t: "Los negocios lo necesitan",
    d: "Muchos negocios locales quieren estar en redes pero no tienen tiempo ni idea de por dónde empezar.",
  },
];

const BLOQUES = [
  {
    n: "01",
    t: "Contenido con IA",
    items: [
      "Reels, TikToks y Shorts hechos con herramientas de IA",
      "Voces con IA para narrar tus videos",
      "Contenido sin mostrar tu cara, con personajes, imágenes y texto",
      "Ideas y guiones para saber qué publicar",
    ],
  },
  {
    n: "02",
    t: "Vender a negocios locales",
    items: [
      "Cómo ofrecer tus servicios por WhatsApp y por llamada",
      "Guiones de venta para el primer mensaje y la llamada",
      "Cómo cerrar y responder las dudas más comunes",
      "Plantillas listas para copiar y adaptar",
    ],
  },
];

const PASOS = [
  { t: "Aprende", d: "Sigue las lecciones paso a paso con Pixel, a tu ritmo." },
  { t: "Crea", d: "Haz tus propios videos con IA y arma ejemplos para enseñar." },
  {
    t: "Vende",
    d: "Ofrece tu servicio a negocios locales con los guiones y plantillas del curso.",
  },
];

const PARA_QUIEN = [
  "Quieres crear contenido pero no te sientes cómodo saliendo a cámara.",
  "Te llama la atención la IA y quieres usarla para algo práctico.",
  "Buscas aprender una habilidad que puedas ofrecer como servicio.",
  "Te animas a hablar con negocios de tu zona por WhatsApp o por teléfono.",
];

const FAQS = [
  {
    pregunta: "¿Cuándo empieza el curso?",
    respuesta:
      "El curso está en preventa y empieza cuando se lance. Quienes aparten su lugar en la preventa entran primero y reciben el aviso antes que nadie.",
  },
  {
    pregunta: "¿Necesito experiencia?",
    respuesta:
      "No. Está pensado para empezar desde cero, paso a paso. Como en cualquier habilidad, los resultados dependen de cada persona y de la práctica que le dediques.",
  },
  {
    pregunta: "¿Necesito mostrar mi cara?",
    respuesta:
      "No. Una parte central del curso es crear contenido sin salir a cámara, usando IA para imágenes, personajes y voces.",
  },
  {
    pregunta: "¿Qué herramientas voy a usar?",
    respuesta:
      "Herramientas de inteligencia artificial para guiones, imágenes, video y voz, además de tu celular o computadora. La lista completa se comparte dentro del curso.",
  },
  {
    pregunta: "¿Cómo pago?",
    respuesta:
      "Elige tu plan y escríbenos por WhatsApp con el botón. Ahí coordinamos el pago y te confirmamos tu lugar.",
  },
  {
    pregunta: "¿Qué diferencia hay entre Pro y Élite?",
    respuesta:
      "Pro cubre la creación de contenido con IA. Élite incluye todo lo de Pro y además cómo vender servicios a negocios locales por WhatsApp y llamada, guiones de venta y cierre, plantillas listas y una sesión grupal en vivo al mes.",
  },
];

export default function CursoPixelPage() {
  const elite = C.planes.find((p) => p.destacado) ?? C.planes[0];
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={s.hero} aria-labelledby="curso-titulo">
        <div className={`glow glow--ember glow--breathe ${s.heroGlow}`} aria-hidden="true" />
        <div className="container">
          <nav aria-label="Migas de pan" className={seo.migas}>
            <ol>
              <li>
                <Link href="/">Inicio</Link>
              </li>
              <li>
                <Link href="/cursos">Cursos</Link>
              </li>
              <li aria-current="page">Pixel</li>
            </ol>
          </nav>
          <div className={s.heroGrid} style={{ marginTop: 24 }}>
            <div className={s.heroTexto}>
              <span className={s.sello}>Preventa abierta</span>
              <h1 className={`t-display ${s.h1Curso}`} id="curso-titulo">
                <Hl texto="Contenido con *IA* que vende" />
              </h1>
              <p className={seo.intro}>
                Crea contenido con IA y véndelo a negocios. Aprende con Pixel a hacer Reels, TikToks
                y Shorts con inteligencia artificial, con voces de IA y sin mostrar tu cara.
                Después, aprende a ofrecer ese servicio a negocios locales por WhatsApp y llamada.
              </p>
              <ul className={s.chips}>
                {C.etiquetas.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <div className={seo.acciones}>
                <a className="btn btn-primary" href="#planes">
                  Apartar mi lugar
                </a>
                <a className="btn btn-ghost" href="#temario">
                  Ver qué aprendes
                </a>
              </div>
            </div>
            <div className={s.figura}>
              <Image
                src={C.imagen.src}
                alt={C.imagen.alt}
                width={C.imagen.ancho}
                height={C.imagen.alto}
                priority
                sizes="(min-width: 900px) 420px, 80vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Por qué ahora ---------- */}
      <section className="section" aria-labelledby="porque-titulo">
        <div className="container">
          <Encabezado
            antetitulo="Por qué ahora"
            titulo="El video corto está en todos lados y la *IA* lo hace más fácil"
            id="porque-titulo"
          />
          <ul className={s.tres}>
            {POR_QUE.map((x) => (
              <li key={x.t} className="card">
                <h3 className="t-title">{x.t}</h3>
                <p className="muted">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Temario ---------- */}
      <section className="section" id="temario" aria-labelledby="temario-titulo">
        <div className="container">
          <Encabezado
            antetitulo="Qué vas a aprender"
            titulo="Dos habilidades, *un solo* curso"
            id="temario-titulo"
          />
          <div className={s.dos}>
            {BLOQUES.map((b) => (
              <article key={b.n} className={`card ${s.bloque}`}>
                <p className={s.bloqueNum} aria-hidden="true">
                  {b.n}
                </p>
                <h3 className="t-title">{b.t}</h3>
                <ul className={s.checks}>
                  {b.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Cómo funciona ---------- */}
      <section className="section" aria-labelledby="pasos-titulo">
        <div className="container">
          <Encabezado
            antetitulo="Cómo funciona"
            titulo="Aprende, *crea* y vende"
            id="pasos-titulo"
          />
          <ol className={s.tres}>
            {PASOS.map((p, i) => (
              <li key={p.t} className="card">
                <span className={s.pasoNum}>{i + 1}</span>
                <h3 className="t-title">{p.t}</h3>
                <p className="muted">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Para quién ---------- */}
      <section className="section" aria-labelledby="quien-titulo">
        <div className="container">
          <Encabezado
            antetitulo="Para quién es"
            titulo="Este curso es *para ti* si…"
            id="quien-titulo"
          />
          <ul className={s.paraQuien}>
            {PARA_QUIEN.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Planes ---------- */}
      <section className="section" id="planes" aria-labelledby="planes-titulo">
        <div className="container">
          <Encabezado antetitulo="Preventa" titulo="Elige tu *plan*" id="planes-titulo">
            Aparta tu lugar con precio de preventa. Quienes aparten ahora entran primero cuando se
            lance el curso.
          </Encabezado>
          <ul className={s.planes}>
            {C.planes.map((p) => (
              <li key={p.id} className={`card ${s.plan} ${p.destacado ? s.planDestacado : ""}`}>
                {p.destacado ? <span className={s.planSello}>Más completo</span> : null}
                <h3 className="t-title">{p.nombre}</h3>
                <p className={s.planPrecio}>
                  <span className={s.planCifra}>{formatoMXN(p.preventa)}</span>
                  <span className="muted">MXN</span>
                  <span className={s.planAntes}>Después: {formatoMXN(p.despues)} MXN</span>
                </p>
                <ul className={s.checks}>
                  {p.incluye.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <a
                  className={`btn ${p.destacado ? "btn-primary" : "btn-ghost"} ${s.planBtn}`}
                  href={linkApartar(C, p)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconoWhatsApp />
                  Apartar plan {p.nombre}
                </a>
              </li>
            ))}
          </ul>
          <p className={`muted ${s.notaPrecios}`}>
            El pago se coordina por WhatsApp. Precios de preventa por tiempo limitado.
          </p>
        </div>
      </section>

      <FAQ faqs={FAQS} />

      <WhatsAppCTA
        titulo="Aprende a crear. Aprende a *vender*."
        texto="Escríbenos por WhatsApp y aparta tu lugar en la preventa. Quienes aparten ahora entran primero."
        mensaje={`Hola, quiero apartar mi lugar en el ${C.nombre}, plan ${elite.nombre}.`}
        boton="Apartar mi lugar por WhatsApp"
      >
        <p className="muted">Imágenes de Pixel generadas con IA.</p>
      </WhatsAppCTA>
    </>
  );
}
