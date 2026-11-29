"use client";

import { useEffect, useRef } from "react";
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
 * Al hacer scroll se aceleran y siguen la dirección del scroll (vuelven solas a su ritmo).
 * Nunca se detienen (con "reducir movimiento" van más lentas y sin acelerones). El texto real está una vez para lectores de pantalla.
 */
export function CintaMovimiento() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Nunca se detiene. Con "reducir movimiento" va más lenta y sin acelerones ni inclinación.
    const suave = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let impulso = 0;
    let dir = 1;
    let ultimoY = window.scrollY;
    let visible = true;
    let raf = 0;
    const base = suave ? 0.35 : 0.6; // px por cuadro

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (a.current?.parentElement) io.observe(a.current.parentElement);

    const alScroll = () => {
      const d = window.scrollY - ultimoY;
      ultimoY = window.scrollY;
      if (d !== 0) dir = d > 0 ? 1 : -1;
      if (!suave) impulso = Math.max(-40, Math.min(40, impulso + d * 0.15));
    };
    window.addEventListener("scroll", alScroll, { passive: true });

    const paso = () => {
      raf = requestAnimationFrame(paso);
      if (!visible || !a.current || !b.current) return;
      impulso *= 0.92;
      x += base * dir + impulso * 0.5;
      const ancho = a.current.scrollWidth / 2;
      if (ancho > 0) x = ((x % ancho) + ancho) % ancho;
      const inclina = Math.max(-8, Math.min(8, impulso * 0.25));
      a.current.style.transform = `translate3d(${-x}px,0,0) skewX(${-inclina}deg)`;
      b.current.style.transform = `translate3d(${x - ancho}px,0,0) skewX(${inclina}deg)`;
    };
    raf = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", alScroll);
    };
  }, []);

  return (
    <div className={s.cinta} role="region" aria-label="Tu negocio puede ser el siguiente">
      <p className="sr-only">
        {SERVICIOS.join(", ")}. Para {GIROS.slice(0, -1).join(", ").toLowerCase()}, en todo México.
      </p>
      <div className={`${s.franja} ${s.franjaA}`} aria-hidden="true">
        <div ref={a} className={s.pista}>
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
          <Linea palabras={SERVICIOS} />
        </div>
      </div>
      <div className={`${s.franja} ${s.franjaB}`} aria-hidden="true">
        <div ref={b} className={s.pista}>
          <Linea palabras={GIROS} />
          <Linea palabras={GIROS} />
        </div>
      </div>
    </div>
  );
}
