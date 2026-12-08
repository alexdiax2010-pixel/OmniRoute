import { z } from "zod";

/**
 * Catálogo de productos (puro: sin servidor ni base de datos, se prueba en tests/unit/catalogo.test.ts).
 */

/** Carpetas de clientes/ cuya página sabe mostrar el catálogo (y cuyo cliente ve el panel). */
export const CARPETAS_CON_CATALOGO = ["forja"] as const;

export function carpetaConCatalogo(carpeta: string | null | undefined): boolean {
  return Boolean(carpeta && (CARPETAS_CON_CATALOGO as readonly string[]).includes(carpeta));
}

export const LINEAS = ["sport", "lifestyle"] as const;
export type Linea = (typeof LINEAS)[number];
export const NOMBRE_LINEA: Record<Linea, string> = { sport: "Sport", lifestyle: "Lifestyle" };

export type Producto = {
  id: string;
  prospecto_id: string;
  nombre: string;
  marca: string;
  linea: Linea;
  descripcion: string;
  /** MXN; null = "precio por confirmar" */
  precio: number | null;
  tallas: string[];
  /** ruta dentro del bucket "catalogo": <prospecto_id>/<archivo> */
  foto: string | null;
  disponible: boolean;
  orden: number;
  creado: string;
  actualizado: string;
};

export type DatosProducto = Pick<Producto, "nombre" | "marca" | "linea" | "descripcion" | "precio" | "tallas" | "disponible" | "orden">;

const texto = (max: number, mensaje: string) =>
  z
    .string()
    .transform((s) => s.trim().replace(/\s+/g, " "))
    .pipe(z.string().max(max, mensaje));

/** Lee los campos del formulario del panel (FormData → objeto validado). */
export const esquemaProducto = z.object({
  nombre: texto(120, "El nombre es muy largo (máx. 120).").pipe(z.string().min(1, "Escribe el nombre del producto.")),
  marca: texto(60, "La marca es muy larga (máx. 60)."),
  linea: z.enum(LINEAS, { message: "Elige Sport o Lifestyle." }),
  descripcion: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().max(600, "La descripción es muy larga (máx. 600).")),
  precio: z
    .string()
    .transform((s) => s.replace(/[$,\s]/g, ""))
    .pipe(
      z
        .string()
        .refine((s) => s === "" || /^\d{1,7}(\.\d{1,2})?$/.test(s), "Escribe el precio solo con números, ej. 899 o 899.50.")
    )
    .transform((s) => (s === "" ? null : Number(s))),
  tallas: z
    .string()
    .transform((s) =>
      Array.from(
        new Set(
          s
            .split(/[,/;]+/)
            .map((t) => t.trim().toUpperCase())
            .filter(Boolean)
        )
      )
    )
    .pipe(
      z
        .array(z.string().max(12, "Cada talla debe ser corta, ej. M o 32."))
        .max(20, "Máximo 20 tallas.")
    ),
  disponible: z.boolean(),
  orden: z.number().int().min(0).max(9999),
});

export function leerFormularioProducto(f: FormData) {
  const orden = Number(String(f.get("orden") ?? "0").trim() || "0");
  return esquemaProducto.safeParse({
    nombre: String(f.get("nombre") ?? ""),
    marca: String(f.get("marca") ?? ""),
    linea: String(f.get("linea") ?? ""),
    descripcion: String(f.get("descripcion") ?? ""),
    precio: String(f.get("precio") ?? ""),
    tallas: String(f.get("tallas") ?? ""),
    disponible: f.get("disponible") === "on",
    orden: Number.isFinite(orden) ? Math.trunc(orden) : 0,
  });
}

/** Lo que recibe la página pública: sin ids internos del cliente ni productos ocultos. */
export type ProductoPublico = {
  id: string;
  nombre: string;
  marca: string;
  linea: Linea;
  descripcion: string;
  precio: number | null;
  tallas: string[];
  foto: string | null;
};

export function ordenarProductos<T extends Pick<Producto, "orden" | "creado">>(lista: T[]): T[] {
  return [...lista].sort((a, b) => a.orden - b.orden || a.creado.localeCompare(b.creado));
}

export function vistaPublica(lista: Producto[], urlFoto: (ruta: string) => string): ProductoPublico[] {
  return ordenarProductos(lista.filter((p) => p.disponible)).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    marca: p.marca,
    linea: p.linea,
    descripcion: p.descripcion,
    precio: p.precio,
    tallas: p.tallas,
    foto: p.foto ? urlFoto(p.foto) : null,
  }));
}

/** JSON seguro dentro de <script>: escapa "<", ">", "&" y separadores de línea Unicode. */
export function jsonSeguro(valor: unknown): string {
  return JSON.stringify(valor)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** Inserta el catálogo como <script type="application/json" id="sky-catalogo"> antes de </head>. */
export function inyectarCatalogo(html: string, productos: ProductoPublico[]): string {
  const etiqueta = `<script type="application/json" id="sky-catalogo">${jsonSeguro(productos)}</script>`;
  const i = html.search(/<\/head>/i);
  return i === -1 ? etiqueta + html : html.slice(0, i) + etiqueta + html.slice(i);
}

export function formatoPrecio(precio: number | null): string {
  if (precio == null) return "Precio por confirmar";
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: precio % 1 ? 2 : 0 }).format(precio);
}
