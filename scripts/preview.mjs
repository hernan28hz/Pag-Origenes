/**
 * Sirve la carpeta out/ (el sitio ya compilado) en http://localhost:4321,
 * igual que el hosting. Úsalo para probar la velocidad real: `npm run dev`
 * compila cada sección al visitarla por primera vez y siempre es más lento.
 *
 *   npm run build   →   npm run preview
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".xml": "application/xml", ".ico": "image/x-icon" };

if (!fs.existsSync(root)) {
  console.error("No existe out/. Ejecuta primero: npm run build");
  process.exit(1);
}
http
  .createServer((req, res) => {
    const url = decodeURIComponent((req.url || "/").split("?")[0]);
    if (url === "/") { res.writeHead(302, { Location: "/es/" }); return res.end(); }
    let file = path.join(root, url);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) { res.writeHead(404, { "Content-Type": types[".html"] }); return fs.createReadStream(path.join(root, "404.html")).pipe(res); }
    res.writeHead(200, { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Sitio compilado en http://localhost:${port}/es/`));
