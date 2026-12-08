"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "@/app/panel/panel.module.css";

const PESTANAS = [
  { href: "/panel", texto: "Resumen" },
  { href: "/panel/ventas", texto: "Ventas" },
  { href: "/panel/catalogo", texto: "Catálogo" },
];

export function Pestanas() {
  const ruta = usePathname();
  return (
    <nav className={s.tabs} aria-label="Secciones del panel">
      {PESTANAS.map((p) => {
        const activa = p.href === "/panel" ? ruta === "/panel" || ruta === "/portal/panel" : ruta.endsWith(p.href);
        return (
          <Link key={p.href} href={p.href} className={`${s.tab} ${activa ? s.tabActiva : ""}`} aria-current={activa ? "page" : undefined}>
            {p.texto}
          </Link>
        );
      })}
    </nav>
  );
}
