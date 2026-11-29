"use client";

import { useEffect, useRef, type RefObject } from "react";

type Opciones = {
  /** 1 = avanza a la izquierda, -1 = a la derecha. */
  sentido?: 1 | -1;
  /** Segundos que tarda en recorrer media pista (la lista va duplicada). */
  segundos?: number;
  /** El scroll de la página la acelera y le da su dirección. */
  scroll?: boolean;
  /** Se inclina un poco según la velocidad. */
  inclinar?: boolean;
  /** Mientras sea true no se mueve (p. ej. con la ventana de la demo abierta). */
  pausada?: RefObject<boolean>;
};

const limitar = (v: number, m: number) => Math.max(-m, Math.min(m, v));

/**
 * Franja infinita que nunca se detiene y se puede arrastrar con el dedo o el ratón:
 * sigue al dedo y, al soltar con impulso, sale disparada más rápido y vuelve sola a su ritmo.
 * Devuelve un ref que es true justo después de un arrastre (para no abrir una tarjeta por error).
 */
export function useFranjaInfinita(pista: RefObject<HTMLElement | null>, zona: RefObject<HTMLElement | null>, opc: Opciones = {}) {
  const { sentido = 1, segundos = 60, scroll = false, inclinar = false, pausada } = opc;
  const arrastrado = useRef(false);

  useEffect(() => {
    const el = pista.current;
    const area = zona.current;
    if (!el || !area) return;
    const suave = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let vel = 0;
    let dir = 1;
    let visible = true;
    let raf = 0;
    let ultimoY = window.scrollY;
    let tocando = false;
    let capturado = false;
    let ultimoX = 0;
    let ultimoT = 0;
    let muestra = 0;
    let movido = 0;

    const mitad = () => el.scrollWidth / 2;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(area);

    const alScroll = () => {
      const d = window.scrollY - ultimoY;
      ultimoY = window.scrollY;
      if (!scroll || d === 0) return;
      dir = d > 0 ? 1 : -1;
      if (!suave) vel = limitar(vel + d * 0.15 * sentido, 40);
    };
    const abajo = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      tocando = true;
      capturado = false;
      movido = 0;
      muestra = 0;
      arrastrado.current = false;
      ultimoX = e.clientX;
      ultimoT = performance.now();
    };
    const mover = (e: PointerEvent) => {
      if (!tocando) return;
      const dx = e.clientX - ultimoX;
      const ahora = performance.now();
      const dt = Math.max(1, ahora - ultimoT);
      ultimoX = e.clientX;
      ultimoT = ahora;
      movido += Math.abs(dx);
      if (movido > 6 && !capturado) {
        capturado = true;
        arrastrado.current = true;
        try {
          area.setPointerCapture(e.pointerId);
        } catch {
          /* el navegador ya tomó el gesto */
        }
      }
      if (!capturado) return;
      x -= dx;
      // velocidad en px por cuadro (≈16 ms), suavizada
      muestra = muestra * 0.4 + (-dx / dt) * 16 * 0.6;
    };
    const arriba = () => {
      if (!tocando) return;
      tocando = false;
      if (capturado) vel = limitar(muestra * 1.8, 90); // el impulso sale más rápido que el dedo
    };
    const clic = (e: MouseEvent) => {
      if (arrastrado.current) {
        e.preventDefault();
        e.stopPropagation();
        arrastrado.current = false;
      }
    };

    const paso = () => {
      raf = requestAnimationFrame(paso);
      if (!visible || pausada?.current) return;
      const m = mitad();
      if (m <= 0) return;
      const base = (m / (segundos * 60)) * (suave ? 0.55 : 1);
      if (!tocando) {
        vel *= 0.95;
        x += base * sentido * dir + vel;
      }
      x = ((x % m) + m) % m;
      const sesgo = inclinar && !suave ? limitar(vel * 0.25, 8) : 0;
      el.style.transform = `translate3d(${-x}px,0,0)${sesgo ? ` skewX(${-sesgo}deg)` : ""}`;
    };

    window.addEventListener("scroll", alScroll, { passive: true });
    area.addEventListener("pointerdown", abajo);
    area.addEventListener("pointermove", mover);
    area.addEventListener("pointerup", arriba);
    area.addEventListener("pointercancel", arriba);
    area.addEventListener("lostpointercapture", arriba);
    area.addEventListener("click", clic, true);
    raf = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", alScroll);
      area.removeEventListener("pointerdown", abajo);
      area.removeEventListener("pointermove", mover);
      area.removeEventListener("pointerup", arriba);
      area.removeEventListener("pointercancel", arriba);
      area.removeEventListener("lostpointercapture", arriba);
      area.removeEventListener("click", clic, true);
    };
  }, [pista, zona, sentido, segundos, scroll, inclinar, pausada]);

  return arrastrado;
}
