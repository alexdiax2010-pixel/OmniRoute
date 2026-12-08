import { describe, expect, it } from "vitest";
import { HASH_RELLENO, esquemaClave, esquemaUsuario, hashClave, verificarClave } from "@/lib/panel/clave";
import { firmarToken, verificarToken } from "@/lib/auth-token";

describe("panel: contraseñas", () => {
  it("el hash verifica la contraseña correcta y rechaza otra", () => {
    const h = hashClave("Clave-de-prueba-123");
    expect(h.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(h).not.toContain("Clave-de-prueba-123");
    expect(verificarClave("Clave-de-prueba-123", h)).toBe(true);
    expect(verificarClave("clave-de-prueba-123", h)).toBe(false);
    expect(verificarClave("", h)).toBe(false);
  });

  it("cada hash usa sal distinta", () => {
    expect(hashClave("misma-clave-1")).not.toBe(hashClave("misma-clave-1"));
  });

  it("hash mal formado o de relleno nunca verifica", () => {
    expect(verificarClave("x", "texto-cualquiera")).toBe(false);
    expect(verificarClave("x", "scrypt$9999999$8$1$AAAA$AAAA")).toBe(false);
    expect(verificarClave("AAAAAAAAAA", HASH_RELLENO)).toBe(false);
  });

  it("valida usuario y contraseña", () => {
    expect(esquemaUsuario.parse("  Punto.Club ")).toBe("punto.club");
    expect(esquemaUsuario.safeParse("ab").success).toBe(false);
    expect(esquemaUsuario.safeParse("con espacio").success).toBe(false);
    expect(esquemaUsuario.safeParse("ñandú").success).toBe(false);
    expect(esquemaClave.safeParse("corta").success).toBe(false);
    expect(esquemaClave.safeParse("suficientemente-larga").success).toBe(true);
  });

  it("el token de tienda conserva la marca y la versión", () => {
    const t = firmarToken({ k: "sesion", e: "puntoclub", r: "cliente", p: "punto-club", m: "tienda", v: 3 }, "secreto-de-prueba-largo", 60_000);
    const p = verificarToken(t, "secreto-de-prueba-largo", "sesion");
    expect(p?.m).toBe("tienda");
    expect(p?.v).toBe(3);
    expect(verificarToken(t, "otro-secreto-de-prueba", "sesion")).toBeNull();
  });
});
