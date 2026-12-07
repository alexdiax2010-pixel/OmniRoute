import type { TipoMuestra } from "@/config/muestras";

export const dos = (n: number) => String(n).padStart(2, "0");

export const TIPOS: Record<TipoMuestra, string> = {
  menu: "Menú y pedidos",
  reserva: "Citas y reservas",
  cotiza: "Cotizaciones",
};

export const FILTROS: { valor: TipoMuestra | "todos"; texto: string }[] = [
  { valor: "todos", texto: "Todos" },
  { valor: "menu", texto: TIPOS.menu },
  { valor: "reserva", texto: TIPOS.reserva },
  { valor: "cotiza", texto: TIPOS.cotiza },
];
