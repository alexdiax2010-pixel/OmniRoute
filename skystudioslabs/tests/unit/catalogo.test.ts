import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  carpetaConCatalogo,
  formatoPrecio,
  inyectarCatalogo,
  jsonSeguro,
  leerFormularioProducto,
  vistaPublica,
  type Producto,
} from "@/lib/catalogo/tipos";
import { sitioConCatalogo } from "@/lib/catalogo/sitio";
import { pideHtml } from "@/lib/catalogo/servir";
import type { Sitio } from "@/lib/types";

function form(datos: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(datos)) f.set(k, v);
  return f;
}

function producto(p: Partial<Producto>): Producto {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    prospecto_id: "forja",
    nombre: "Playera",
    marca: "Nike",
    linea: "sport",
    descripcion: "",
    precio: 899,
    tallas: ["M"],
    foto: null,
    disponible: true,
    orden: 0,
    creado: "2026-12-08T00:00:00.000Z",
    actualizado: "2026-12-08T00:00:00.000Z",
    ...p,
  };
}

describe("formulario de producto", () => {
  it("limpia y normaliza los campos", () => {
    const r = leerFormularioProducto(
      form({ nombre: "  Playera   Dri-FIT ", marca: "Nike", linea: "lifestyle", precio: "$1,299.50", tallas: "s, m / l; m", orden: "3", disponible: "on" })
    );
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data).toMatchObject({ nombre: "Playera Dri-FIT", linea: "lifestyle", precio: 1299.5, tallas: ["S", "M", "L"], orden: 3, disponible: true });
  });

  it("precio vacío = por confirmar y casilla sin marcar = oculto", () => {
    const r = leerFormularioProducto(form({ nombre: "Short", linea: "sport", precio: "" }));
    expect(r.success && r.data.precio).toBe(null);
    expect(r.success && r.data.disponible).toBe(false);
  });

  it("rechaza nombre vacío, línea inválida y precio con letras", () => {
    expect(leerFormularioProducto(form({ nombre: " ", linea: "sport" })).success).toBe(false);
    expect(leerFormularioProducto(form({ nombre: "X", linea: "otra" })).success).toBe(false);
    expect(leerFormularioProducto(form({ nombre: "X", linea: "sport", precio: "mil" })).success).toBe(false);
  });
});

describe("vista pública e inyección", () => {
  it("solo manda productos visibles, ordenados, sin prospecto_id y con URL de foto", () => {
    const lista = [
      producto({ id: "b", nombre: "B", orden: 2, foto: "forja/x.webp" }),
      producto({ id: "a", nombre: "A", orden: 1 }),
      producto({ id: "c", nombre: "Oculto", disponible: false }),
    ];
    const v = vistaPublica(lista, (r) => `https://cdn/${r}`);
    expect(v.map((p) => p.nombre)).toEqual(["A", "B"]);
    expect(v[1].foto).toBe("https://cdn/forja/x.webp");
    expect(JSON.stringify(v)).not.toContain("prospecto_id");
  });

  it("escapa el JSON para que no pueda cerrar el <script>", () => {
    const json = jsonSeguro({ n: "</script><script>alert(1)</script>&\u2028" });
    expect(json).not.toContain("<");
    expect(json).not.toContain(">");
    expect(JSON.parse(json).n).toBe("</script><script>alert(1)</script>&\u2028");
  });

  it("inserta el catálogo antes de </head>", () => {
    const html = inyectarCatalogo("<html><head><title>x</title></head><body></body></html>", []);
    expect(html).toContain('<script type="application/json" id="sky-catalogo">[]</script></head>');
  });

  it("solo consulta el catálogo para páginas HTML", () => {
    expect(pideHtml([])).toBe(true);
    expect(pideHtml(["index.html"])).toBe(true);
    expect(pideHtml(["img", "hero.webp"])).toBe(false);
    expect(pideHtml(["forja.js"])).toBe(false);
  });

  it("formatea el precio", () => {
    expect(formatoPrecio(null)).toBe("Precio por confirmar");
    expect(formatoPrecio(899)).toMatch(/899/);
  });
});

describe("qué sitios tienen catálogo", () => {
  const base: Sitio = { slug: "forja", tipo: "propuesta", prospecto_id: "p1", carpeta: "forja", dominio_propio: null, activo: true, expira: null, creado: "" };
  it("solo carpetas habilitadas, del prospecto y activas; prefiere el sitio de cliente", () => {
    expect(carpetaConCatalogo("forja")).toBe(true);
    expect(carpetaConCatalogo("yoka")).toBe(false);
    expect(sitioConCatalogo([base], "otro")).toBe(null);
    expect(sitioConCatalogo([{ ...base, activo: false }], "p1")).toBe(null);
    expect(sitioConCatalogo([{ ...base, carpeta: "yoka" }], "p1")).toBe(null);
    const cliente = { ...base, slug: "forja-mx", tipo: "cliente" as const };
    expect(sitioConCatalogo([base, cliente], "p1")?.slug).toBe("forja-mx");
  });
});

describe("repo local del catálogo", () => {
  let dir = "";
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "catalogo-"));
    process.env.SKY_CATALOGO_FILE = path.join(dir, "catalogo.json");
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_URL;
  });
  afterAll(async () => {
    delete process.env.SKY_CATALOGO_FILE;
    if (dir) await rm(dir, { recursive: true, force: true });
  });

  it("cada cliente solo ve y modifica sus productos", async () => {
    const repo = await import("@/lib/catalogo/repo");
    const datos = { nombre: "Hoodie", marca: "Gymshark", linea: "lifestyle" as const, descripcion: "", precio: 1200, tallas: ["L"], disponible: true, orden: 0 };
    const a = await repo.crearProducto("cliente-a", datos, null);
    await repo.crearProducto("cliente-b", { ...datos, nombre: "Otro", disponible: false }, null);

    expect((await repo.listarProductos("cliente-a")).map((p) => p.nombre)).toEqual(["Hoodie"]);
    await expect(repo.actualizarProducto("cliente-b", a.id, { nombre: "Hack" })).rejects.toThrow();
    expect(await repo.borrarProducto("cliente-b", a.id)).toBe(null);

    await repo.actualizarProducto("cliente-a", a.id, { precio: 999 });
    expect((await repo.obtenerProducto("cliente-a", a.id))?.precio).toBe(999);
    expect(await repo.listarProductosPublicos("cliente-b")).toEqual([]);

    expect(repo.rutaFotoValida("cliente-a/00000000-0000-4000-8000-000000000001.webp", "cliente-a")).toBe(true);
    expect(repo.rutaFotoValida("cliente-a/00000000-0000-4000-8000-000000000001.webp", "cliente-b")).toBe(false);
    expect(repo.rutaFotoValida("../x/00000000-0000-4000-8000-000000000001.webp")).toBe(false);

    await repo.borrarProducto("cliente-a", a.id);
    expect(await repo.listarProductos("cliente-a")).toEqual([]);
  });
});
