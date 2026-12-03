import Image from "next/image";
import Link from "next/link";
import { formatoMXN, type Curso } from "@/config/cursos";
import s from "./cursos.module.css";

/** Tarjeta de un curso (hub /cursos y bloque del home). */
export function TarjetaCurso({ curso, dataPlan = false }: { curso: Curso; dataPlan?: boolean }) {
  const desde = Math.min(...curso.planes.map((p) => p.preventa));
  return (
    <Link
      href={`/cursos/${curso.slug}`}
      className={`card ${s.tarjeta}`}
      data-plan={dataPlan ? "" : undefined}
      data-cam-target={dataPlan ? "featured" : undefined}
    >
      <Image
        src={curso.imagen.src}
        alt={curso.imagen.alt}
        width={curso.imagen.ancho}
        height={curso.imagen.alto}
        sizes="200px"
      />
      <div>
        {curso.estado === "preventa" ? <span className={s.sello}>Preventa abierta</span> : null}
        <h3 className="t-title">{curso.nombre}</h3>
        <p className="muted">{curso.resumen}</p>
        <p className={s.tarjetaDesde}>
          Desde <strong>{formatoMXN(desde)} MXN</strong> en preventa
        </p>
        <span className="btn btn-primary">Ver el curso</span>
      </div>
    </Link>
  );
}

/** Espacio para el siguiente curso. */
export function TarjetaProxima({ dataPlan = false }: { dataPlan?: boolean }) {
  return (
    <div className={`card ${s.proximo}`} data-plan={dataPlan ? "" : undefined}>
      <span className={s.sello}>Próximamente</span>
      <h3 className="t-title">Más cursos en camino</h3>
      <p className="muted">
        Estamos preparando nuevos cursos sobre IA, contenido y ventas para negocios. Síguenos para
        enterarte primero.
      </p>
    </div>
  );
}
