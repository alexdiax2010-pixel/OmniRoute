/**
 * PROYECTOS DE MUESTRA: diseños de demostración para negocios FICTICIOS.
 * No son clientes: en la portada se presentan siempre como "conceptos de demostración"
 * y no cuentan en la constelación ni en "Nuestros clientes" (eso vive en config/portafolio.ts).
 * Las capturas salen de marketing/portafolio/maquetas.html (node marketing/portafolio/render.cjs).
 */
export type Muestra = {
  id: string;
  nombre: string;
  giro: string;
  ciudad: string;
  /** Lo que muestra el diseño, en pocas palabras. */
  idea: string;
};

export const MUESTRAS: Muestra[] = [
  { id: "taqueria", nombre: "El Fogón de Tula", giro: "Taquería", ciudad: "Pachuca", idea: "Menú y pedidos por WhatsApp" },
  { id: "dental", nombre: "Sonríe Clínica Dental", giro: "Dentista", ciudad: "Querétaro", idea: "Citas y tratamientos con precio" },
  { id: "barberia", nombre: "Navaja & Co.", giro: "Barbería", ciudad: "Monterrey", idea: "Reservas en 30 segundos" },
  { id: "cafe", nombre: "Casa Grano", giro: "Cafetería", ciudad: "Oaxaca", idea: "Carta y café para llevar" },
  { id: "taller", nombre: "Torque", giro: "Taller mecánico", ciudad: "León", idea: "Cotización y diagnóstico" },
  { id: "estetica", nombre: "Lirio Studio", giro: "Estética y uñas", ciudad: "Puebla", idea: "Paquetes y reservas" },
  { id: "veterinaria", nombre: "Huellitas Vet", giro: "Veterinaria", ciudad: "Mérida", idea: "Urgencias y recordatorios" },
  { id: "abogados", nombre: "Arce & Morales", giro: "Despacho jurídico", ciudad: "CDMX", idea: "Áreas y primera consulta" },
];

export const imagenMuestra = (id: string) => `/portafolio/muestras/${id}.webp`;
