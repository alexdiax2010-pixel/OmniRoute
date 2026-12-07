"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import s from "./cortina.module.css";

const EVENTO = "sky-cortina";
const BANDERA = "sky-cortina";
const DURACION = 620;

function llegaConCortina(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(BANDERA) === "1";
  } catch {
    return false;
  }
}

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cortina curva en naranja que barre la pantalla al abrir un proyecto (inspirada en la transición de
 * una galería fotográfica): sube cubriendo la página, se navega y en la página nueva sigue de largo.
 */
export function Cortina() {
  const router = useRouter();
  // Al llegar por una navegación con cortina, el primer render ya sale cubierto (sin parpadeo).
  // La bandera solo existe en navegaciones del lado del cliente, así que no afecta la hidratación.
  const [fase, setFase] = useState<"quieta" | "entrando" | "saliendo">(() => (llegaConCortina() ? "saliendo" : "quieta"));

  const llego = useRef(fase === "saliendo");

  useEffect(() => {
    let t: number | undefined;
    if (llego.current) {
      try {
        sessionStorage.removeItem(BANDERA);
      } catch {
        /* ignorar */
      }
      t = window.setTimeout(() => setFase("quieta"), sinMovimiento() ? 0 : DURACION + 80);
    }
    const alNavegar = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      setFase("entrando");
      window.setTimeout(() => {
        try {
          sessionStorage.setItem(BANDERA, "1");
        } catch {
          /* ignorar */
        }
        router.push(href);
      }, sinMovimiento() ? 0 : DURACION);
    };
    window.addEventListener(EVENTO, alNavegar);
    return () => {
      window.removeEventListener(EVENTO, alNavegar);
      window.clearTimeout(t);
    };
  }, [router]);

  if (fase === "quieta") return null;
  return (
    <div className={`${s.cortina} ${fase === "entrando" ? s.entrando : s.saliendo}`} aria-hidden="true">
      <div className={s.hoja} />
    </div>
  );
}

/** Enlace que abre su destino con la cortina. Clic con Ctrl/⌘/medio: comportamiento normal del navegador. */
export function EnlaceCortina({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode; "aria-label"?: string; "aria-current"?: "page" }) {
  const alClic = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: href }));
  };
  return (
    <a href={href} className={className} onClick={alClic} {...rest}>
      {children}
    </a>
  );
}
