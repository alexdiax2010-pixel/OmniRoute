import { describe, expect, it } from "vitest";
import {
  formatoCorto,
  inicioSemana,
  leerFormularioVenta,
  porCanal,
  resumen,
  serie,
  topeEje,
  topProductos,
  totalVenta,
  type Venta,
} from "@/lib/ventas/tipos";

let n = 0;
function v(fecha: string, cantidad: number, precio: number, extra: Partial<Venta> = {}): Venta {
  n += 1;
  return {
    id: `v${n}`,
    prospecto_id: "p1",
    fecha,
    producto_id: null,
    descripcion: "Hoodie",
    marca: "Nike",
    talla: "M",
    cantidad,
    precio_unitario: precio,
    canal: "tienda",
    creado: `${fecha}T12:00:00Z`,
    ...extra,
  };
}

describe("ventas: periodos", () => {
  it("la semana empieza en lunes", () => {
    expect(inicioSemana("2026-12-08")).toBe("2026-12-07"); // martes → lunes
    expect(inicioSemana("2026-12-07")).toBe("2026-12-07");
    expect(inicioSemana("2026-12-13")).toBe("2026-12-07"); // domingo
  });

  it("totalVenta multiplica sin errores de redondeo", () => {
    expect(totalVenta({ cantidad: 3, precio_unitario: 199.9 })).toBe(599.7);
  });
});

describe("ventas: resumen", () => {
  const hoy = "2026-12-08"; // martes
  const lista = [
    v("2026-12-07", 2, 500), // esta semana, lunes
    v("2026-12-08", 1, 1000), // hoy
    v("2026-11-30", 1, 1000), // lunes semana pasada (comparable)
    v("2026-12-02", 5, 100), // miércoles semana pasada (no comparable a martes)
    v("2026-11-05", 1, 300), // mes pasado, antes del día 8
    v("2026-11-20", 1, 900), // mes pasado, después del día 8
    v("2025-03-01", 1, 400), // año pasado
  ];
  const r = resumen(lista, hoy);

  it("semana actual contra la semana pasada al mismo día", () => {
    expect(r.semana.total).toBe(2000);
    expect(r.semana.piezas).toBe(3);
    expect(r.semana.ventas).toBe(2);
    expect(r.semana.anterior.total).toBe(1000);
    expect(r.semana.variacion).toBe(100);
  });

  it("mes actual contra el mes pasado hasta el mismo día", () => {
    expect(r.mes.total).toBe(2500); // 7, 8 dic + 2 dic (5×100)
    expect(r.mes.anterior.total).toBe(300);
  });

  it("año actual y variación nula si el anterior fue cero", () => {
    expect(r.anio.total).toBe(2000 + 1000 + 500 + 300 + 900);
    expect(r.anio.anterior.total).toBe(400);
    expect(resumen([v("2026-12-08", 1, 10)], hoy).semana.variacion).toBeNull();
  });
});

describe("ventas: series", () => {
  const hoy = "2026-12-08";
  const lista = [v("2026-12-08", 1, 100), v("2026-01-15", 2, 50), v("2024-06-01", 1, 70)];

  it("12 semanas que terminan en la actual", () => {
    const s = serie(lista, hoy, "semana");
    expect(s).toHaveLength(12);
    expect(s[11].desde).toBe("2026-12-07");
    expect(s[11].actual).toBe(true);
    expect(s[11].total).toBe(100);
    expect(s[0].desde).toBe("2026-09-21");
  });

  it("12 meses (incluye cruce de año) y 5 años", () => {
    const m = serie(lista, hoy, "mes");
    expect(m).toHaveLength(12);
    expect(m[0].clave).toBe("2026-01");
    expect(m[0].total).toBe(100);
    expect(m[11].clave).toBe("2026-12");
    const a = serie(lista, hoy, "anio");
    expect(a.map((p) => p.clave)).toEqual(["2022", "2023", "2024", "2025", "2026"]);
    expect(a[2].total).toBe(70);
    expect(a[4].total).toBe(200);
  });
});

describe("ventas: rankings y formato", () => {
  it("agrupa por producto y canal", () => {
    const l = [
      v("2026-12-01", 1, 100, { descripcion: "Short" }),
      v("2026-12-01", 2, 300, { descripcion: "Hoodie", canal: "whatsapp" }),
      v("2026-12-02", 1, 50, { descripcion: "Short", canal: "whatsapp" }),
    ];
    expect(topProductos(l)[0]).toEqual({ nombre: "Hoodie", total: 600, piezas: 2 });
    expect(porCanal(l).map((f) => f.nombre)).toEqual(["WhatsApp", "Tienda"]);
  });

  it("formatos de eje", () => {
    expect(topeEje(0)).toBe(1000);
    expect(topeEje(3400)).toBe(5000);
    expect(topeEje(1800)).toBe(2000);
    expect(formatoCorto(12500)).toBe("$13 k");
    expect(formatoCorto(2500)).toBe("$2.5 k");
    expect(formatoCorto(800)).toBe("$800");
  });
});

describe("ventas: formulario", () => {
  function fd(o: Record<string, string>) {
    const f = new FormData();
    for (const [k, val] of Object.entries(o)) f.set(k, val);
    return f;
  }
  const base = { fecha: "2026-12-08", descripcion: " Hoodie  oversize ", marca: "Nike", talla: "m", cantidad: "2", precio_unitario: "$1,299.50", canal: "whatsapp" };

  it("acepta una venta válida y normaliza", () => {
    const r = leerFormularioVenta(fd(base), "2026-12-08");
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.descripcion).toBe("Hoodie oversize");
      expect(r.data.talla).toBe("M");
      expect(r.data.precio_unitario).toBe(1299.5);
      expect(r.data.producto_id).toBeNull();
    }
  });

  it("rechaza fecha futura, cantidad 0 y canal inválido", () => {
    expect(leerFormularioVenta(fd({ ...base, fecha: "2026-12-09" }), "2026-12-08").success).toBe(false);
    expect(leerFormularioVenta(fd({ ...base, cantidad: "0" }), "2026-12-08").success).toBe(false);
    expect(leerFormularioVenta(fd({ ...base, canal: "tiktok" }), "2026-12-08").success).toBe(false);
    expect(leerFormularioVenta(fd({ ...base, descripcion: "" }), "2026-12-08").success).toBe(false);
  });
});
