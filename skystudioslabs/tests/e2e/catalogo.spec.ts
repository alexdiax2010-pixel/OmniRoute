import { test, expect, type Page } from "@playwright/test";
import { entrarConEnlaceLocal, soloEscritorio, url } from "./helpers";

test.beforeEach(({}, testInfo) => {
  test.skip(soloEscritorio(testInfo), "Catálogo sólo en desktop-1440");
});

/** El navegador sí resuelve *.localhost (el cliente HTTP de Node no). */
async function leerPagina(page: Page): Promise<string> {
  const otra = await page.context().newPage();
  await otra.goto(url("propuesta", "/forja/"));
  const html = await otra.content();
  await otra.close();
  return html;
}

// WEBP de 1x1 válido (firma RIFF....WEBP).
const WEBP = Buffer.from("UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=", "base64");

test("la tienda entra a su panel con su marca y administra el catálogo", async ({ page }) => {
  // El enlace mágico lleva al portal; una tienda con catálogo termina en su panel.
  await entrarConEnlaceLocal(page, url(null, "/portal/login"), "tienda@sky.test");
  await expect(page).toHaveURL(/\/panel\/?$/);
  await expect(page.getByText("PUNTO CLUB", { exact: false }).first()).toBeVisible();
  await expect(page.getByText("Sky Studios")).toHaveCount(0);
  await page.getByRole("link", { name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/panel\/catalogo/);

  const nuevo = page.getByRole("region", { name: "Agregar producto" });
  await nuevo.getByLabel("Foto del producto").setInputFiles({ name: "p.webp", mimeType: "image/webp", buffer: WEBP });
  await nuevo.getByLabel("Nombre").fill("Playera de prueba E2E");
  await nuevo.getByLabel("Marca").fill("Nike");
  await nuevo.getByLabel("Precio (MXN)").fill("899");
  await nuevo.getByLabel("Tallas").fill("s, m");
  await nuevo.getByRole("button", { name: "Agregar producto" }).click();
  await expect(page.getByText("Producto agregado")).toBeVisible();
  await expect(page.getByText("Playera de prueba E2E").first()).toBeVisible();

  // La página pública recibe el catálogo inyectado por el servidor.
  const html = await leerPagina(page);
  expect(html).toContain('id="sky-catalogo"');
  expect(html).toContain("Playera de prueba E2E");
  expect(html).not.toContain("prospecto_id");

  // Ocultarlo lo saca de la página.
  await page.getByRole("button", { name: "Ocultar" }).click();
  await expect(page.getByText("Oculto", { exact: true })).toBeVisible();
  const html2 = await leerPagina(page);
  expect(html2).not.toContain("Playera de prueba E2E");

  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText("Aún no hay productos")).toBeVisible();
});

test("la tienda registra una venta y la ve en el resumen", async ({ page }) => {
  await entrarConEnlaceLocal(page, url(null, "/panel/login"), "tienda@sky.test");
  await expect(page).toHaveURL(/\/panel\/?$/);
  await expect(page.getByText("Aún no hay ventas registradas")).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Secciones del panel" });

  await tabs.getByRole("link", { name: "Ventas" }).click();
  const form = page.getByRole("form", { name: "Registrar venta" });
  await form.getByLabel("¿Qué se vendió?").fill("Hoodie E2E");
  await form.getByLabel("Marca").fill("Gymshark");
  await form.getByLabel("Talla").fill("l");
  await form.getByLabel("Piezas").fill("2");
  await form.getByLabel("Precio por pieza (MXN)").fill("1250");
  await form.getByLabel("¿Dónde se vendió?").selectOption("whatsapp");
  await expect(form.getByText("Total: $2,500")).toBeVisible();
  await form.getByRole("button", { name: "Registrar venta" }).click();
  await expect(page.getByText("Venta registrada.")).toBeVisible();
  await expect(page.getByRole("cell", { name: /Hoodie E2E/ })).toBeVisible();

  await tabs.getByRole("link", { name: "Resumen" }).click();
  await expect(page.getByText("$2,500").first()).toBeVisible();
  for (const vista of ["Mensual", "Anual"]) {
    await page.getByRole("link", { name: vista }).click();
    await expect(page.getByText("$2,500").first()).toBeVisible();
  }
  await expect(page.getByRole("region", { name: "Por canal" }).getByText("WhatsApp")).toBeVisible();

  // Borrarla la saca del resumen.
  await tabs.getByRole("link", { name: "Ventas" }).click();
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Borrar" }).click();
  await expect(page.getByText("Todavía no hay ventas registradas")).toBeVisible();
});

test("el panel sin sesión lleva al login del panel", async ({ page }) => {
  for (const ruta of ["/panel", "/panel/ventas", "/portal/catalogo"]) {
    await page.goto(ruta);
    await expect(page).toHaveURL(/\/(panel|portal)\/login/);
  }
});

test("un cliente sin tienda no entra al panel", async ({ page }) => {
  await entrarConEnlaceLocal(page, url(null, "/portal/login"), "cliente@sky.test");
  await expect(page).toHaveURL(/\/portal\/?$/);
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/portal\/?$/);
});
