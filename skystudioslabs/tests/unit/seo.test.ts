import { describe, it, expect } from "vitest";
import { PAGINAS_SEO, RUTAS_SEO } from "@/lib/seo/paginas";
import { metadataSEO, schemasPagina } from "@/lib/seo/metadata";
import { construirSitemap, construirRobots, RUTAS_PRIVADAS } from "@/lib/seo/sitemap";
import { faqPage, professionalService, serializarJsonLd, webSite } from "@/lib/seo/schema";
import { alternatesPara, INICIO } from "@/lib/seo/metadata";
import type { Sitio } from "@/lib/types";

const SITE = "https://skystudioslabs.com";
const ROOT = "skystudioslabs.com";

const sitio = (p: Partial<Sitio> & Pick<Sitio, "slug" | "tipo">): Sitio => ({
  prospecto_id: null,
  carpeta: p.slug,
  dominio_propio: null,
  activo: true,
  expira: null,
  creado: "2026-01-01T00:00:00.000Z",
  ...p,
});

const SITIOS: Sitio[] = [
  sitio({ slug: "taller-ramirez", tipo: "cliente" }),
  sitio({ slug: "barberia-inactiva", tipo: "cliente", activo: false }),
  sitio({ slug: "propuesta-dental", tipo: "propuesta", expira: "2027-01-01" }),
];

describe("páginas SEO", () => {
  it("son 8 con slugs únicos (4 servicios + 4 giros)", () => {
    expect(PAGINAS_SEO).toHaveLength(8);
    expect(new Set(PAGINAS_SEO.map((p) => p.slug)).size).toBe(8);
    expect(PAGINAS_SEO.filter((p) => p.tipo === "servicio")).toHaveLength(4);
    expect(PAGINAS_SEO.filter((p) => p.tipo === "giro")).toHaveLength(4);
  });

  it.each(PAGINAS_SEO.map((p) => [p.slug, p] as const))("%s tiene title, description, canonical y schema", (slug, p) => {
    expect(p.titulo.length).toBeGreaterThan(10);
    expect(p.descripcion.length).toBeGreaterThan(80);
    expect(p.descripcion.length).toBeLessThanOrEqual(170);
    const meta = metadataSEO(slug);
    expect(meta.title).toBe(p.titulo);
    expect(meta.description).toBe(p.descripcion);
    expect(meta.alternates?.canonical).toBe(`/${slug}`);
    expect(meta.openGraph).toBeTruthy();
    expect(meta.alternates?.languages).toEqual({ "es-MX": `/${slug}`, "x-default": `/${slug}` });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", description: p.descripcion });
    const schemas = schemasPagina(p, SITE);
    const tipos = schemas.map((s) => s["@type"]);
    expect(tipos).toEqual(expect.arrayContaining(["Service", "FAQPage", "BreadcrumbList"]));
    expect(p.faqs.length).toBeGreaterThanOrEqual(4);
  });

  it("las páginas de giro responden las 4 preguntas base", () => {
    for (const p of PAGINAS_SEO.filter((x) => x.tipo === "giro")) {
      const preguntas = p.faqs.map((f) => f.pregunta);
      expect(preguntas).toEqual(
        expect.arrayContaining(["¿Cuánto tarda?", "¿Qué necesito darte?", "¿Incluye dominio?", "¿Puedo hacer cambios?"])
      );
      const dominio = p.faqs.find((f) => f.pregunta === "¿Incluye dominio?")!;
      expect(dominio.respuesta).toContain("skystudioslabs.com");
    }
  });

  it("los títulos y descripciones no se repiten", () => {
    expect(new Set(PAGINAS_SEO.map((p) => p.titulo)).size).toBe(8);
    expect(new Set(PAGINAS_SEO.map((p) => p.descripcion)).size).toBe(8);
  });
});

describe("schema.org", () => {
  it("ProfessionalService cubre todo México con teléfono de llamadas y WhatsApp de ventas", () => {
    const ps = professionalService(SITE);
    expect(ps["@type"]).toBe("ProfessionalService");
    expect(ps.areaServed).toEqual({ "@type": "Country", name: "México" });
    expect(JSON.stringify(ps)).not.toMatch(/Zapopan|Guadalajara|Jalisco/);
    expect(ps.sameAs).toEqual(["https://www.instagram.com/sky_studiolabs"]);
    expect(ps.telephone).toBe("+523330282202");
    expect(JSON.stringify(ps.contactPoint)).toContain("+524492889487");
    expect(JSON.stringify(ps.contactPoint)).toContain("+523330282202");
  });
  it("FAQPage y serialización segura", () => {
    const f = faqPage([{ pregunta: "¿<script>?", respuesta: "</script>" }]);
    expect(f["@type"]).toBe("FAQPage");
    expect(serializarJsonLd(f)).not.toContain("<");
  });
});

describe("sitemap", () => {
  const mapa = construirSitemap(SITIOS, SITE, ROOT);
  const urls = mapa.map((e) => e.url);

  it("incluye el inicio y las 8 páginas SEO", () => {
    expect(urls).toContain(`${SITE}/`);
    for (const ruta of RUTAS_SEO) expect(urls).toContain(`${SITE}${ruta}`);
  });
  it("incluye sólo sitios de cliente activos", () => {
    expect(urls).toContain("https://taller-ramirez.skystudioslabs.com/");
    expect(urls.some((u) => u.includes("barberia-inactiva"))).toBe(false);
    expect(urls.some((u) => u.includes("propuesta"))).toBe(false);
  });
  it("excluye admin, portal, propuestas y duplicados /c/", () => {
    for (const u of urls) {
      expect(u).not.toMatch(/\/(admin|portal|propuestas|sitios|api)(\/|$)/);
      expect(u).not.toMatch(/\/\/(admin|portal|propuesta)\./);
      expect(u).not.toContain("/c/");
    }
  });
  it("usa http en localhost", () => {
    const local = construirSitemap(SITIOS, "http://localhost:3000", "localhost:3000").map((e) => e.url);
    expect(local).toContain("http://taller-ramirez.localhost:3000/");
  });
});

describe("robots", () => {
  it("el dominio principal bloquea admin, portal y propuestas", () => {
    const r = construirRobots("skystudioslabs.com", ROOT, SITE);
    const regla = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(regla.allow).toBe("/");
    for (const ruta of ["/admin", "/portal", "/propuestas", "/api", "/sitios"]) {
      expect(regla.disallow).toContain(ruta);
      expect(RUTAS_PRIVADAS).toContain(ruta);
    }
    expect(r.sitemap).toBe(`${SITE}/sitemap.xml`);
  });
  it.each(["propuesta", "admin", "portal"])("%s. bloquea todo", (sub) => {
    const r = construirRobots(`${sub}.skystudioslabs.com`, ROOT, SITE);
    const regla = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(regla.disallow).toBe("/");
    expect(regla.allow).toBeUndefined();
  });
});

describe("contacto", () => {
  it("WhatsApp al 449 y teléfono de llamadas al 33", async () => {
    const { linkWhatsApp, formatoTelefono, SITIO } = await import("@/config/sitio");
    expect(linkWhatsApp("hola")).toBe("https://wa.me/524492889487?text=hola");
    expect(formatoTelefono(SITIO.telefono)).toBe("+52 33 3028 2202");
    expect(formatoTelefono(SITIO.whatsapp)).toBe("+52 44 9288 9487");
  });
});

describe("sitemap usa solo sitios públicos", () => {
  it("app/sitemap.ts lee listarSitiosPublicos (con service role), no listarSitios (requiere sesión)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("app/sitemap.ts", "utf8");
    expect(src).toContain("listarSitiosPublicos()");
    expect(src).not.toMatch(/listarSitios\(\)/);
  });
});

describe("metadatos y schema extra", () => {
  it("hreflang es-MX + x-default", () => {
    expect(alternatesPara("/")).toEqual({ canonical: "/", languages: { "es-MX": "/", "x-default": "/" } });
  });
  it("la portada declara el mismo título/descr. que usa OG", async () => {
    const { readFileSync } = await import("node:fs");
    const layout = readFileSync("app/(sitio)/layout.tsx", "utf8");
    expect(layout).toContain("compartirPara(\"/\", INICIO.titulo, INICIO.descripcion)");
    expect(INICIO.descripcion.length).toBeLessThanOrEqual(170);
  });
  it("ProfessionalService lista los 4 servicios reales sin ratings ni precios inventados", () => {
    const ps = professionalService(SITE);
    const cat = ps.hasOfferCatalog as { itemListElement: { itemOffered: { url: string } }[] };
    expect(cat.itemListElement).toHaveLength(4);
    for (const o of cat.itemListElement) expect(o.itemOffered.url.startsWith(`${SITE}/`)).toBe(true);
    const txt = JSON.stringify(ps);
    expect(txt).not.toMatch(/aggregateRating|"review"|"price"/);
  });
  it("WebSite en es-MX enlazado al negocio", () => {
    const w = webSite(SITE);
    expect(w).toMatchObject({ "@type": "WebSite", inLanguage: "es-MX", publisher: { "@id": `${SITE}/#negocio` } });
  });
  it("migas de JSON-LD usan el mismo texto que las visibles", () => {
    for (const p of PAGINAS_SEO) {
      const bc = schemasPagina(p, SITE).find((x) => x["@type"] === "BreadcrumbList") as { itemListElement: { name: string }[] };
      expect(bc.itemListElement.map((i) => i.name)).toEqual(["Inicio", p.menu]);
    }
  });
  it("next.config marca noindex en admin./portal./propuesta.", async () => {
    const { default: cfg } = await import("../../next.config");
    const reglas = await cfg.headers!();
    const porHost = reglas.find((r) => r.has?.some((h) => h.type === "host"));
    expect(porHost?.headers).toContainEqual({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    const re = new RegExp(`^${(porHost!.has![0] as { value: string }).value}$`);
    for (const h of ["admin.skystudioslabs.com", "portal.skystudioslabs.com", "propuesta.skystudioslabs.com"]) expect(re.test(h)).toBe(true);
    expect(re.test("skystudioslabs.com")).toBe(false);
    expect(re.test("taller-ramirez.skystudioslabs.com")).toBe(false);
  });
});

describe("páginas legales en el sitemap", () => {
  it("incluye aviso de privacidad y términos", async () => {
    const { construirSitemap } = await import("@/lib/seo/sitemap");
    const urls = construirSitemap([], "https://skystudioslabs.com", "skystudioslabs.com").map((e) => e.url);
    expect(urls).toContain("https://skystudioslabs.com/aviso-de-privacidad");
    expect(urls).toContain("https://skystudioslabs.com/terminos-y-condiciones");
  });
});

describe("proyectos de muestra en el sitemap", () => {
  it("incluye la galería y una página por proyecto", async () => {
    const { construirSitemap } = await import("@/lib/seo/sitemap");
    const { MUESTRAS } = await import("@/config/muestras");
    const urls = construirSitemap([], "https://skystudioslabs.com", "skystudioslabs.com").map((e) => e.url);
    expect(urls).toContain("https://skystudioslabs.com/proyectos");
    for (const m of MUESTRAS) expect(urls).toContain(`https://skystudioslabs.com/proyectos/${m.id}`);
  });
});
