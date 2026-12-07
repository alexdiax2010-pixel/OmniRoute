"use client";

import { useEffect } from "react";

/**
 * Orquestador de escenas: mejora progresiva. El HTML de cada escena ya viene completo del
 * servidor; este componente solo carga GSAP/Lenis dinámicamente y anima encima.
 */
export function SceneOrchestrator() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-home]");
    if (!root) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    // Diferir: la intro ya se anima con CSS desde el primer frame, así que el motor (GSAP, Lenis,
    // escenas) arranca con la primera intención del usuario (rueda, toque, tecla, scroll) o, si no
    // la hay, ~3 s después de `load` en un momento ocioso. Así no compite con la hidratación.
    const INTENT = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"] as const;
    let stopListening = () => {};
    const whenIdle = () =>
      new Promise<void>((resolve) => {
        let done = false;
        let timer: number | undefined;
        const go = () => {
          if (done) return;
          done = true;
          stopListening();
          resolve();
        };
        const opts: AddEventListenerOptions = { passive: true, once: true };
        for (const ev of INTENT) window.addEventListener(ev, go, opts);
        const afterLoad = () => {
          timer = window.setTimeout(() => {
            const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
              .requestIdleCallback;
            if (ric) ric(go, { timeout: 1000 });
            else go();
          }, 3000);
        };
        if (document.readyState === "complete") afterLoad();
        else window.addEventListener("load", afterLoad, { once: true });
        stopListening = () => {
          for (const ev of INTENT) window.removeEventListener(ev, go);
          window.removeEventListener("load", afterLoad);
          window.clearTimeout(timer);
        };
      });

    whenIdle()
      .then(() => (cancelled ? Promise.reject(new Error("cancelado")) : import("./anim/setup")))
      .then(({ setupScenes }) => setupScenes(root, () => {}, () => cancelled))
      .then((fn) => {
        if (cancelled) fn();
        else cleanup = fn;
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // Si falla la animación, el contenido sigue visible (todo viene del servidor).
        console.error("[escenas] no se pudo iniciar la animación", err);
      });

    return () => {
      cancelled = true;
      stopListening();
      cleanup?.();
    };
  }, []);

  return null;
}
