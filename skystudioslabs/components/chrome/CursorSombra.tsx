"use client";

import { useEffect, useRef } from "react";
import styles from "./chrome.module.css";

/**
 * Sombra verde que sigue al cursor con un pequeño retraso.
 * Solo en equipos con mouse (no en táctiles) y sin "reducir movimiento".
 */
export function CursorSombra() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const conMouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!conMouse.matches || reducir.matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let sx = x;
    let sy = y;
    let escala = 1;
    let meta = 1;
    let raf = 0;
    let activo = false;

    const cuadro = () => {
      sx += (x - sx) * 0.16;
      sy += (y - sy) * 0.16;
      escala += (meta - escala) * 0.14;
      el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${escala})`;
      const quieto = Math.abs(x - sx) < 0.3 && Math.abs(y - sy) < 0.3 && Math.abs(meta - escala) < 0.005;
      raf = quieto ? 0 : requestAnimationFrame(cuadro);
    };
    const animar = () => {
      if (!raf) raf = requestAnimationFrame(cuadro);
    };

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!activo) {
        activo = true;
        sx = x;
        sy = y;
        el.dataset.visible = "1";
      }
      const t = e.target as Element | null;
      meta = t?.closest?.("a, button, [role='button'], summary, input, textarea, select") ? 1.45 : 1;
      animar();
    };
    const salir = () => {
      activo = false;
      delete el.dataset.visible;
    };

    window.addEventListener("pointermove", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    window.addEventListener("blur", salir);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
      window.removeEventListener("blur", salir);
    };
  }, []);

  return <div ref={ref} className={styles.cursorSombra} aria-hidden="true" />;
}
