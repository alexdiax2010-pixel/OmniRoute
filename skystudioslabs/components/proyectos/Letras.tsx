"use client";

import { useEffect, useRef } from "react";
import s from "./proyectos.module.css";

/** Letras gigantes dispersas (posición y velocidad de paralaje propias de cada una). */
const LETRAS = [
  { l: "P", x: 52, y: 6, v: 0.18 },
  { l: "R", x: 64, y: 30, v: 0.32 },
  { l: "O", x: 74, y: 4, v: 0.12 },
  { l: "Y", x: 84, y: 42, v: 0.4 },
  { l: "E", x: 58, y: 58, v: 0.26 },
  { l: "C", x: 70, y: 72, v: 0.5 },
  { l: "T", x: 90, y: 14, v: 0.22 },
  { l: "O", x: 80, y: 82, v: 0.36 },
  { l: "S", x: 46, y: 80, v: 0.3, acento: true },
];

export function Letras() {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hijos = Array.from(el.children) as HTMLElement[];
    let raf = 0;
    const pintar = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      hijos.forEach((h, i) => {
        h.style.transform = `translate3d(0, ${-y * LETRAS[i].v}px, 0)`;
      });
    };
    const alScroll = () => {
      if (!raf) raf = requestAnimationFrame(pintar);
    };
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={caja} className={s.letras} aria-hidden="true">
      {LETRAS.map((x, i) => (
        <span
          key={i}
          className={`${s.letra} ${x.acento ? s.letraAcento : ""}`}
          style={{ left: `${x.x}%`, top: `${x.y}%`, "--i": i } as React.CSSProperties}
        >
          {x.l}
        </span>
      ))}
    </div>
  );
}
