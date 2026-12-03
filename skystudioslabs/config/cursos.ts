/**
 * Cursos de Sky Studios Labs. EDITA ESTE ARCHIVO para cambiar precios, textos o agregar cursos.
 * Montos en pesos mexicanos (MXN). La página /cursos y /cursos/<slug> leen todo de aquí.
 */
import { linkWhatsApp } from "./sitio";

export type PlanCurso = {
  id: string;
  nombre: string;
  /** Precio de preventa. */
  preventa: number;
  /** Precio cuando termine la preventa. */
  despues: number;
  destacado?: boolean;
  incluye: string[];
};

export type Curso = {
  slug: string;
  nombre: string;
  /** Texto corto para tarjetas. */
  resumen: string;
  estado: "preventa" | "disponible" | "proximamente";
  imagen: { src: string; ancho: number; alto: number; alt: string };
  etiquetas: string[];
  planes: PlanCurso[];
};

export const CURSO_PIXEL: Curso = {
  slug: "pixel",
  nombre: "Curso de Pixel",
  resumen:
    "Crea Reels, TikToks y Shorts con IA sin mostrar tu cara, y aprende a vender ese servicio a negocios locales por WhatsApp y llamada.",
  estado: "preventa",
  imagen: {
    src: "/cursos/pixel-laptop.jpg",
    ancho: 800,
    alto: 978,
    alt: "Pixel, el robot naranja de Sky Studios Labs, trabajando en su laptop",
  },
  etiquetas: ["Contenido con IA", "Sin mostrar tu cara", "Ventas a negocios locales"],
  planes: [
    {
      id: "pro",
      nombre: "Pro",
      preventa: 299,
      despues: 499,
      incluye: [
        "Crear Reels, TikToks y Shorts con IA",
        "Voces con IA para narrar tus videos",
        "Contenido sin mostrar tu cara",
        "Ideas y guiones para publicar",
      ],
    },
    {
      id: "elite",
      nombre: "Élite",
      preventa: 1499,
      despues: 2499,
      destacado: true,
      incluye: [
        "Todo lo del plan Pro",
        "Cómo vender servicios a negocios locales por WhatsApp y llamada",
        "Guiones de venta y cierre",
        "Plantillas listas para copiar",
        "Sesión grupal en vivo una vez al mes",
      ],
    },
  ],
};

export const CURSOS: Curso[] = [CURSO_PIXEL];

export function obtenerCurso(slug: string): Curso | undefined {
  return CURSOS.find((c) => c.slug === slug);
}

/** "$1,499" */
export function formatoMXN(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

/** WhatsApp con el mensaje para apartar un plan (o el curso en general). */
export function linkApartar(curso: Curso, plan?: PlanCurso): string {
  const msg = plan
    ? `Hola, quiero apartar mi lugar en el ${curso.nombre}, plan ${plan.nombre} (preventa ${formatoMXN(plan.preventa)} MXN).`
    : `Hola, quiero información del ${curso.nombre}.`;
  return linkWhatsApp(msg);
}

/** Rutas públicas de cursos (para el sitemap). */
export const RUTAS_CURSOS: string[] = ["/cursos", ...CURSOS.map((c) => `/cursos/${c.slug}`)];
