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

test("el cliente administra su catálogo y aparece en su página", async ({ page }) => {
  await entrarConEnlaceLocal(page, url(null, "/portal/login"), "cliente@sky.test");
  await page.getByRole("link", { name: "Administrar catálogo" }).click();
  await expect(page).toHaveURL(/\/portal\/catalogo/);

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

test("/portal/catalogo sin sesión redirige al login", async ({ page }) => {
  await page.goto("/portal/catalogo");
  await expect(page).toHaveURL(/\/portal\/login/);
});
