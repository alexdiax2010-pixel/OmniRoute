// Captura las maquetas de proyectos de muestra (negocios ficticios) en WebP 1280x800.
// Uso: node marketing/portafolio/render.cjs  → public/portafolio/muestras/<id>.webp
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const html = path.join(__dirname, "maquetas.html");
const salida = path.resolve(__dirname, "../../public/portafolio/muestras");
fs.mkdirSync(salida, { recursive: true });

(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("file://" + html);
  const ids = await p.evaluate(() => window.IDS);
  for (const id of ids) {
    await p.goto("file://" + html + "#" + id);
    await p.reload();
    await p.waitForFunction(() => window.LISTO === true);
    const png = path.join(os.tmpdir(), `muestra-${id}.png`);
    await p.screenshot({ path: png });
    const webp = path.join(salida, `${id}.webp`);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-c:v", "libwebp", "-quality", "82", webp]);
    fs.rmSync(png);
    console.log(id, Math.round(fs.statSync(webp).size / 1024) + " KB");
  }
  await b.close();
})();
