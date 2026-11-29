/**
 * PROYECTOS DE MUESTRA: diseños de demostración para negocios FICTICIOS.
 * No son clientes: en la portada se presentan siempre como "conceptos de demostración"
 * y no cuentan en la constelación ni en "Nuestros clientes" (eso vive en config/portafolio.ts).
 * La demo animada y las capturas salen de public/muestras/demo.html
 * (capturas: node marketing/portafolio/render.cjs).
 */
export type TipoMuestra = "menu" | "reserva" | "cotiza";

export type Muestra = {
  id: string;
  nombre: string;
  giro: string;
  ciudad: string;
  /** Lo que muestra el diseño, en pocas palabras. */
  idea: string;
  tipo: TipoMuestra;
  /** Función propia de este giro (se suma a las del tipo). */
  extra: string;
};

const FUNCIONES: Record<TipoMuestra, string[]> = {
  menu: ["Menú con precios siempre al día", "Carrito con el total automático", "El pedido completo llega a tu WhatsApp"],
  reserva: ["Calendario con solo horarios libres", "Confirmación al instante", "Recordatorio automático por WhatsApp"],
  cotiza: ["Formulario guiado, sin llamadas", "Te llega ordenado a tu WhatsApp", "Respondes con precio en minutos"],
};

export const funcionesDe = (m: Muestra) => [...FUNCIONES[m.tipo], m.extra, "Ubicación, horario y botón para llamar"];

export const MUESTRAS: Muestra[] = [
  { id: "taqueria", nombre: "El Fogón de Tula", giro: "Taquería", ciudad: "Pachuca", idea: "Menú y pedidos por WhatsApp", tipo: "menu", extra: "Pedidos para llevar o a domicilio" },
  { id: "dental", nombre: "Sonríe Clínica Dental", giro: "Dentista", ciudad: "Querétaro", idea: "Citas y tratamientos con precio", tipo: "reserva", extra: "Tratamientos con precio claro" },
  { id: "floreria", nombre: "Pétalo & Tallo", giro: "Florería", ciudad: "Morelia", idea: "Catálogo y entregas el mismo día", tipo: "menu", extra: "Dedicatoria y dirección en el pedido" },
  { id: "barberia", nombre: "Navaja & Co.", giro: "Barbería", ciudad: "Monterrey", idea: "Reservas en 30 segundos", tipo: "reserva", extra: "Elige barbero y servicio" },
  { id: "inmobiliaria", nombre: "Habita Norte", giro: "Inmobiliaria", ciudad: "Chihuahua", idea: "Propiedades y visitas en línea", tipo: "reserva", extra: "Fichas de casas en venta y renta" },
  { id: "cafe", nombre: "Casa Grano", giro: "Cafetería", ciudad: "Oaxaca", idea: "Carta y café para llevar", tipo: "menu", extra: "Pide y pasa a recoger sin fila" },
  { id: "taller", nombre: "Torque", giro: "Taller mecánico", ciudad: "León", idea: "Cotización y diagnóstico", tipo: "cotiza", extra: "Presupuesto antes de tocar el coche" },
  { id: "idiomas", nombre: "Puente Idiomas", giro: "Escuela de inglés", ciudad: "Tijuana", idea: "Cursos y clase muestra gratis", tipo: "reserva", extra: "Clase muestra con enlace en línea" },
  { id: "estetica", nombre: "Lirio Studio", giro: "Estética y uñas", ciudad: "Puebla", idea: "Paquetes y reservas", tipo: "reserva", extra: "Paquetes para novias y eventos" },
  { id: "veterinaria", nombre: "Huellitas Vet", giro: "Veterinaria", ciudad: "Mérida", idea: "Urgencias y recordatorios", tipo: "reserva", extra: "Recordatorio de vacunas" },
  { id: "abogados", nombre: "Arce & Morales", giro: "Despacho jurídico", ciudad: "CDMX", idea: "Áreas y primera consulta", tipo: "cotiza", extra: "Consulta en línea o presencial" },
];

export const imagenMuestra = (id: string) => `/portafolio/muestras/${id}.webp`;
export const demoMuestra = (id: string) => `/muestras/demo.html#${id}`;
