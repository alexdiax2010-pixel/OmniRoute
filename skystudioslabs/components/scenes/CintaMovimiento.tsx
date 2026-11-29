"use client";

import { useRef } from "react";
import { useFranjaInfinita } from "./useFranjaInfinita";
import s from "./cinta.module.css";

const SERVICIOS = ["Tu negocio puede ser el siguiente", "Boceto gratis", "Páginas web", "Google Maps", "Chatbot de WhatsApp", "Redes sociales"];
const GIROS = ["Taquerías", "Dentistas", "Barberías", "Talleres", "Cafeterías", "Estéticas", "Veterinarias", "Abogados", "Florerías", "Inmobiliarias", "En todo México"];

function Linea({ palabras }: { palabras: string[] }) {
  return (
    <>
      {palabras.map((p) => (
        <span key={p} className={s.palabra}>
          {p}
          <svg className={s.estrella} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
          </svg>
        </span>
      ))}
    </>
  );
}

/**
 * Cinta de movimiento continuo: dos franjas cruzadas que avanzan en sentidos contrarios.
 * Al hacer scroll se aceleran y siguen la dirección del scroll; con el dedo se arrastran y, al
 * soltarlas con impulso, salen disparadas más rápido (vuelven solas a su ritmo).
 * Nunca se detienen (con "reducir movimiento" van más lentas y sin acelerones). El texto real está una vez para lectores de pantalla.
 */
export function CintaMovimiento() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const zonaA = useRef<HTMLDivElement>(null);
  const zonaB = useRef<HTMLDivElement>(null);
  useFranjaInfinita(a, zonaA, { sentido: 1, segundos: 40, scroll: true, inclinar: true });
  useFranjaInfinita(b, zonaB, { sentido: -1, segundos: 55, scroll: true, inclinar: true });

  return (
    <div className={s.cinta} role="region" aria-label="Tu negocio puede ser el siguiente">
      <p className="sr-only">
        {SERVICIOS.join(", ")}. Para {GIROS.slice(0, -1).join(", ").toLowerCase()}, en todo México.
      </p>
      <div ref={zonaA} className={`${s.franja} ${s.franjaA}`} aria-hidden="true">
        <div ref={a} className={s.pista}>
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
        </div>
      </div>
      <div ref={zonaB} className={`${s.franja} ${s.franjaB}`} aria-hidden="true">
        <div ref={b} className={s.pista}>
          <Linea palabras={GIROS} />
          <Linea palabras={GIROS} />
        </div>
      </div>
    </div>
  );
}
