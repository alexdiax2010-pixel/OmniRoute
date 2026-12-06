"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import s from "./cookies.module.css";

/** ID de medición de Google Analytics 4 (G-XXXXXXX). No es secreto: se pone en Vercel como NEXT_PUBLIC_GA_ID. */
const GA_ID = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();
const GA_VALIDO = /^G-[A-Z0-9]{4,}$/.test(GA_ID);

/** El CRM, el portal de clientes y el login no se miden. */
const PRIVADA = /^\/(admin|portal|auth)(\/|$)/;
const HOST_PRIVADO = /^(admin|portal)\./;

function esPrivada(url: string) {
  try {
    const u = new URL(url, window.location.href);
    return PRIVADA.test(u.pathname) || HOST_PRIVADO.test(u.hostname);
  } catch {
    return false;
  }
}

type Gtag = (...args: unknown[]) => void;
type Permiso = "si" | "no" | null;
const CLAVE = "sky-cookies";

function leerPermiso(): Permiso {
  try {
    const v = localStorage.getItem(CLAVE);
    return v === "si" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

/**
 * Analítica del sitio público:
 * · Vercel Web Analytics (sin cookies): se activa con un clic en el panel de Vercel → Analytics.
 * · Google Analytics 4 (opcional): solo carga si existe NEXT_PUBLIC_GA_ID. Registra como eventos
 *   los clics a WhatsApp y a llamar, y el envío del formulario de boceto (las conversiones que importan).
 *   Usa cookies, así que primero se pide permiso con un aviso; sin "Aceptar" Google no carga.
 */
export function Analitica() {
  const ruta = usePathname() ?? "/";
  const privada = PRIVADA.test(ruta);
  const [permiso, setPermiso] = useState<Permiso>(null);
  const [listo, setListo] = useState(false);
  useEffect(() => {
    setPermiso(leerPermiso());
    setListo(true);
  }, []);
  const decidir = (v: "si" | "no") => {
    try {
      localStorage.setItem(CLAVE, v);
    } catch {
      /* sin almacenamiento: vale solo para esta visita */
    }
    setPermiso(v);
  };
  const conGA = GA_VALIDO && !privada && permiso === "si";

  useEffect(() => {
    if (!conGA) return;
    const gtag = () => (window as unknown as { gtag?: Gtag }).gtag;
    const alClic = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (/wa\.me|api\.whatsapp\.com/.test(href)) gtag()?.("event", "contacto_whatsapp", { ubicacion: ruta });
      else if (href.startsWith("tel:")) gtag()?.("event", "contacto_llamada", { ubicacion: ruta });
    };
    const alEnviar = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement | null;
      if (f?.closest?.("#contacto")) gtag()?.("event", "generate_lead", { ubicacion: ruta });
    };
    document.addEventListener("click", alClic, true);
    document.addEventListener("submit", alEnviar, true);
    return () => {
      document.removeEventListener("click", alClic, true);
      document.removeEventListener("submit", alEnviar, true);
    };
  }, [ruta, conGA]);

  return (
    <>
      <Analytics beforeSend={(e: BeforeSendEvent) => (esPrivada(e.url) ? null : e)} />
      {GA_VALIDO && !privada && listo && permiso === null && (
        <div className={s.aviso} role="region" aria-label="Aviso de cookies">
          <p>
            Usamos cookies de Google Analytics para saber cómo se usa el sitio y mejorarlo. ¿Nos das permiso?{" "}
            <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
          </p>
          <div className={s.botones}>
            <button type="button" className="btn btn-ghost" onClick={() => decidir("no")}>
              Rechazar
            </button>
            <button type="button" className="btn btn-primary" onClick={() => decidir("si")}>
              Aceptar
            </button>
          </div>
        </div>
      )}
      {conGA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
    </>
  );
}
