import { describe, it, expect } from "vitest";
import { rangoBytes, tipoContenido, MAX_TROZO } from "@/lib/sitios/servir";

describe("rangoBytes", () => {
  it("sin cabecera o con formato raro se sirve entero", () => {
    expect(rangoBytes(null, 100)).toBeNull();
    expect(rangoBytes("bytes=-", 100)).toBeNull();
    expect(rangoBytes("items=0-5", 100)).toBeNull();
  });

  it("rango cerrado, abierto y sufijo", () => {
    expect(rangoBytes("bytes=0-1", 100)).toEqual({ inicio: 0, fin: 1 });
    expect(rangoBytes("bytes=90-", 100)).toEqual({ inicio: 90, fin: 99 });
    expect(rangoBytes("bytes=-10", 100)).toEqual({ inicio: 90, fin: 99 });
    expect(rangoBytes("bytes=50-500", 100)).toEqual({ inicio: 50, fin: 99 });
  });

  it("recorta cada trozo al máximo", () => {
    expect(rangoBytes("bytes=0-", 10 * MAX_TROZO)).toEqual({ inicio: 0, fin: MAX_TROZO - 1 });
    expect(rangoBytes("bytes=10-", 1000, 100)).toEqual({ inicio: 10, fin: 109 });
  });

  it("rangos imposibles", () => {
    expect(rangoBytes("bytes=100-", 100)).toBe("fuera");
    expect(rangoBytes("bytes=5-2", 100)).toBe("fuera");
    expect(rangoBytes("bytes=-0", 100)).toBe("fuera");
  });

  it("mp4 tiene tipo de contenido", () => {
    expect(tipoContenido("mp4")).toBe("video/mp4");
  });
});
