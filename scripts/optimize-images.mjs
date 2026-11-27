/**
 * Genera versiones WebP de cada foto de public/images en varios anchos
 * (public/_img/…). El sitio es estático (Hostinger), así que Next.js no puede
 * optimizar imágenes al vuelo: con esto cada pantalla descarga solo el tamaño
 * que necesita. Se ejecuta solo antes de `npm run dev` y `npm run build`.
 *
 * Los anchos deben coincidir con deviceSizes + imageSizes de next.config.ts.
 * Solo se regeneran las fotos nuevas o modificadas.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const WIDTHS = [256, 384, 640, 1080, 1600, 2200];
const SRC = path.resolve("public/images");
const OUT = path.resolve("public/_img");
const QUALITY = 74;

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

const files = walk(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f));
let made = 0;
for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join("/");
  const mtime = fs.statSync(file).mtimeMs;
  const meta = await sharp(file).metadata();
  for (const w of WIDTHS) {
    const out = path.join(OUT, `${rel}-${w}.webp`);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= mtime) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(file)
      .rotate()
      .resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(out);
    made++;
  }
}
console.log(`Imágenes: ${files.length} fotos, ${made} versiones WebP generadas (public/_img).`);
