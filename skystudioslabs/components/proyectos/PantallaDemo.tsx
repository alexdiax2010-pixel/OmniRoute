"use client";

import { useEffect, useRef, useState } from "react";
import { demoMuestra, type Muestra } from "@/config/muestras";
import s from "./pantalla.module.css";

/** Demo animada de un proyecto de muestra: escritorio (1280×800 escalado) o teléfono (ancho real) según el espacio. */
export function PantallaDemo({ m, className }: { m: Muestra; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setMedida({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const escritorio = medida ? medida.w >= 600 : true;
  const escala = medida && escritorio ? medida.w / 1280 : 1;
  return (
    <div ref={caja} className={`${s.pantalla} ${escritorio ? s.pc : s.tel} ${className ?? ""}`}>
      {medida && (
        <iframe
          key={m.id}
          src={demoMuestra(m.id)}
          title={`Demostración animada de la página de ${m.nombre}`}
          tabIndex={-1}
          style={escritorio ? { width: 1280, height: 800, transform: `scale(${escala})` } : { width: medida.w, height: medida.h }}
        />
      )}
    </div>
  );
}
