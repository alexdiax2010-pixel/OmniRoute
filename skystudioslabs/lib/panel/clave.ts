import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/**
 * Contraseñas del panel de la tienda (funciones puras; se prueban en tests/unit/panel-clave.test.ts).
 * Hash: scrypt (N=16384, r=8, p=1) con sal aleatoria de 16 bytes → "scrypt$16384$8$1$<sal>$<hash>".
 */

const N = 16384;
const R = 8;
const P = 1;
const LARGO = 32;

export const esquemaUsuario = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._-]{2,39}$/, "El usuario lleva de 3 a 40 letras sin acentos, números, punto, guion o guion bajo (sin espacios).");

export const esquemaClave = z
  .string()
  .min(10, "La contraseña debe tener al menos 10 caracteres.")
  .max(128, "La contraseña es demasiado larga.");

export function hashClave(clave: string): string {
  const sal = randomBytes(16);
  const h = scryptSync(clave, sal, LARGO, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${sal.toString("base64url")}$${h.toString("base64url")}`;
}

/** Compara en tiempo constante. Hash mal formado → false. */
export function verificarClave(clave: string, guardado: string): boolean {
  const partes = guardado.split("$");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, salB64, hB64] = partes;
  const nn = Number(n), rr = Number(r), pp = Number(p);
  if (![nn, rr, pp].every(Number.isInteger) || nn > 1 << 17 || rr > 16 || pp > 4) return false;
  const esperado = Buffer.from(hB64, "base64url");
  if (esperado.length !== LARGO) return false;
  const h = scryptSync(clave, Buffer.from(salB64, "base64url"), LARGO, { N: nn, r: rr, p: pp });
  return timingSafeEqual(h, esperado);
}

/** Hash de relleno: cuando el usuario no existe se verifica igual, para no delatarlo por tiempos. */
export const HASH_RELLENO = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
