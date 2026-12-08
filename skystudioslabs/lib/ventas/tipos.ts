import { z } from "zod";
import { esFechaISO, sumarDias } from "@/lib/crm/fechas";

/**
 * Ventas de la tienda y sus analíticas (puro: sin servidor ni base de datos; se prueba en
 * tests/unit/ventas.test.ts). Todas las fechas son YYYY-MM-DD en hora de Ciudad de México.
 */

export const CANALES = ["tienda", "whatsapp", "instagram", "otro"] as const;
export type Canal = (typeof CANALES)[number];
export const NOMBRE_CANAL: Record<Canal, string> = { tienda: "Tienda", whatsapp: "WhatsApp", instagram: "Instagram", otro: "Otro" };

export type Venta = {
  id: string;
  prospecto_id: string;
  fecha: string;
  producto_id: string | null;
  descripcion: string;
  marca: string;
  talla: string;
  cantidad: number;
  precio_unitario: number;
  canal: Canal;
  creado: string;
};

export type DatosVenta = Omit<Venta, "id" | "prospecto_id" | "creado">;

export const totalVenta = (v: Pick<Venta, "cantidad" | "precio_unitario">) => Math.round(v.cantidad * v.precio_unitario * 100) / 100;

const texto = (max: number, msg: string) =>
  z
    .string()
    .transform((s) => s.trim().replace(/\s+/g, " "))
    .pipe(z.string().max(max, msg));

export const esquemaVenta = z.object({
  fecha: z.string().refine(esFechaISO, "Elige una fecha válida."),
  producto_id: z.string().uuid().nullable(),
  descripcion: texto(160, "La descripción es muy larga.").pipe(z.string().min(1, "Elige un producto o escribe qué se vendió.")),
  marca: texto(60, "La marca es muy larga."),
  talla: texto(12, "La talla es muy larga.").transform((s) => s.toUpperCase()),
  cantidad: z.number({ message: "Escribe la cantidad." }).int("La cantidad debe ser un número entero.").min(1, "Mínimo 1 pieza.").max(999, "Máximo 999 piezas."),
  precio_unitario: z.number({ message: "Escribe el precio." }).min(0, "El precio no puede ser negativo.").max(1_000_000, "Revisa el precio."),
  canal: z.enum(CANALES, { message: "Elige dónde se vendió." }),
});

function numero(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").replace(/[$,\s]/g, "");
  return s === "" ? Number.NaN : Number(s);
}

/** FormData del panel → venta validada. La fecha no puede ser futura. */
export function leerFormularioVenta(f: FormData, hoy: string) {
  const r = esquemaVenta.safeParse({
    fecha: String(f.get("fecha") ?? ""),
    producto_id: String(f.get("producto_id") ?? "") || null,
    descripcion: String(f.get("descripcion") ?? ""),
    marca: String(f.get("marca") ?? ""),
    talla: String(f.get("talla") ?? ""),
    cantidad: numero(f.get("cantidad")),
    precio_unitario: numero(f.get("precio_unitario")),
    canal: String(f.get("canal") ?? ""),
  });
  if (r.success && r.data.fecha > hoy) {
    return { success: false as const, error: { issues: [{ message: "La fecha no puede ser futura." }] } };
  }
  return r;
}

// ---------------------------------------------------------------------------
// Periodos
// ---------------------------------------------------------------------------

/** Día de la semana ISO (1 = lunes … 7 = domingo) de una fecha YYYY-MM-DD. */
function diaSemana(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const dia = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dia === 0 ? 7 : dia;
}

/** Lunes de la semana de `iso`. */
export function inicioSemana(iso: string): string {
  return sumarDias(iso, 1 - diaSemana(iso));
}

export const inicioMes = (iso: string) => `${iso.slice(0, 7)}-01`;
export const inicioAnio = (iso: string) => `${iso.slice(0, 4)}-01-01`;

function sumarMeses(iso: string, n: number): string {
  const [y, m] = iso.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}-01`;
}

export type Vista = "semana" | "mes" | "anio";
export const VISTAS: Vista[] = ["semana", "mes", "anio"];

export type Cifras = { total: number; piezas: number; ventas: number };
const vacias = (): Cifras => ({ total: 0, piezas: 0, ventas: 0 });

function sumar(lista: Venta[], desde: string, hasta: string): Cifras {
  const c = vacias();
  for (const v of lista) {
    if (v.fecha < desde || v.fecha > hasta) continue;
    c.total += totalVenta(v);
    c.piezas += v.cantidad;
    c.ventas += 1;
  }
  c.total = Math.round(c.total * 100) / 100;
  return c;
}

export type Comparacion = Cifras & {
  /** periodo anterior hasta el mismo punto (ej. semana pasada de lunes al mismo día) */
  anterior: Cifras;
  /** variación % del total vs. el anterior; null si el anterior fue 0 */
  variacion: number | null;
  desde: string;
  hasta: string;
};

function comparar(lista: Venta[], desde: string, hasta: string, desdeAnt: string, hastaAnt: string): Comparacion {
  const actual = sumar(lista, desde, hasta);
  const anterior = sumar(lista, desdeAnt, hastaAnt);
  const variacion = anterior.total > 0 ? Math.round(((actual.total - anterior.total) / anterior.total) * 1000) / 10 : null;
  return { ...actual, anterior, variacion, desde, hasta };
}

function mismoDiaOFinDeMes(inicio: string, diaOffset: number, finPeriodo: string): string {
  const f = sumarDias(inicio, diaOffset);
  return f > finPeriodo ? finPeriodo : f;
}

/** Totales de esta semana, este mes y este año, contra el periodo anterior al mismo punto. */
export function resumen(lista: Venta[], hoy: string): Record<Vista, Comparacion> {
  const lunes = inicioSemana(hoy);
  const diasSemana = diaSemana(hoy) - 1;
  const lunesAnt = sumarDias(lunes, -7);

  const mes = inicioMes(hoy);
  const mesAnt = sumarMeses(mes, -1);
  const diaMes = Number(hoy.slice(8, 10)) - 1;
  const finMesAnt = sumarDias(mes, -1);

  const anio = inicioAnio(hoy);
  const anioAnt = `${Number(hoy.slice(0, 4)) - 1}-01-01`;
  const finAnioAnt = sumarDias(anio, -1);
  const diaAnio = Math.round((Date.parse(`${hoy}T00:00:00Z`) - Date.parse(`${anio}T00:00:00Z`)) / 86_400_000);

  return {
    semana: comparar(lista, lunes, hoy, lunesAnt, sumarDias(lunesAnt, diasSemana)),
    mes: comparar(lista, mes, hoy, mesAnt, mismoDiaOFinDeMes(mesAnt, diaMes, finMesAnt)),
    anio: comparar(lista, anio, hoy, anioAnt, mismoDiaOFinDeMes(anioAnt, diaAnio, finAnioAnt)),
  };
}

export type Punto = Cifras & { clave: string; etiqueta: string; detalle: string; desde: string; hasta: string; actual: boolean };

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const corta = (iso: string) => `${Number(iso.slice(8, 10))} ${MESES[Number(iso.slice(5, 7)) - 1]}`;

/**
 * Serie para la gráfica: últimas 12 semanas, últimos 12 meses o los últimos 5 años
 * (siempre termina en el periodo actual; los periodos sin ventas cuentan como 0).
 */
export function serie(lista: Venta[], hoy: string, vista: Vista): Punto[] {
  const puntos: Punto[] = [];
  if (vista === "semana") {
    const lunes = inicioSemana(hoy);
    for (let i = 11; i >= 0; i--) {
      const desde = sumarDias(lunes, -7 * i);
      const hasta = sumarDias(desde, 6);
      puntos.push({ ...sumar(lista, desde, hasta), clave: desde, etiqueta: corta(desde), detalle: `Semana del ${corta(desde)} al ${corta(hasta)}`, desde, hasta, actual: i === 0 });
    }
  } else if (vista === "mes") {
    const mes = inicioMes(hoy);
    for (let i = 11; i >= 0; i--) {
      const desde = sumarMeses(mes, -i);
      const hasta = sumarDias(sumarMeses(desde, 1), -1);
      const nombre = MESES[Number(desde.slice(5, 7)) - 1];
      puntos.push({ ...sumar(lista, desde, hasta), clave: desde.slice(0, 7), etiqueta: nombre, detalle: `${nombre} ${desde.slice(0, 4)}`, desde, hasta, actual: i === 0 });
    }
  } else {
    const anio = Number(hoy.slice(0, 4));
    for (let i = 4; i >= 0; i--) {
      const y = anio - i;
      puntos.push({ ...sumar(lista, `${y}-01-01`, `${y}-12-31`), clave: String(y), etiqueta: String(y), detalle: `Año ${y}`, desde: `${y}-01-01`, hasta: `${y}-12-31`, actual: i === 0 });
    }
  }
  return puntos;
}

export type Fila = { nombre: string; total: number; piezas: number };

function agrupar(lista: Venta[], clave: (v: Venta) => string, limite: number): Fila[] {
  const m = new Map<string, Fila>();
  for (const v of lista) {
    const k = clave(v) || "Sin dato";
    const f = m.get(k) ?? { nombre: k, total: 0, piezas: 0 };
    f.total = Math.round((f.total + totalVenta(v)) * 100) / 100;
    f.piezas += v.cantidad;
    m.set(k, f);
  }
  return [...m.values()].sort((a, b) => b.total - a.total || b.piezas - a.piezas).slice(0, limite);
}

/** Ventas dentro del periodo actual de la vista (esta semana / este mes / este año). */
export function ventasDelPeriodo(lista: Venta[], hoy: string, vista: Vista): Venta[] {
  const desde = vista === "semana" ? inicioSemana(hoy) : vista === "mes" ? inicioMes(hoy) : inicioAnio(hoy);
  return lista.filter((v) => v.fecha >= desde && v.fecha <= hoy);
}

export const topProductos = (lista: Venta[], limite = 5) => agrupar(lista, (v) => v.descripcion, limite);
export const porMarca = (lista: Venta[], limite = 6) => agrupar(lista, (v) => v.marca, limite);
export const porCanal = (lista: Venta[]) => agrupar(lista, (v) => NOMBRE_CANAL[v.canal] ?? v.canal, CANALES.length);
export const porTalla = (lista: Venta[], limite = 8) => agrupar(lista, (v) => v.talla, limite);

export function formatoMXN(n: number): string {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
}

/** Etiqueta del eje (compacta): 12500 → "$12.5 k". */
export function formatoCorto(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)} M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)} k`;
  return `$${Math.round(n)}`;
}

/** Tope "bonito" para el eje: 1, 2, 2.5 o 5 × 10^n ≥ máximo. */
export function topeEje(max: number): number {
  if (max <= 0) return 1000;
  const pot = 10 ** Math.floor(Math.log10(max));
  for (const f of [1, 2, 2.5, 5, 10]) if (f * pot >= max) return f * pot;
  return 10 * pot;
}
