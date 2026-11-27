/**
 * Cargador de imágenes para la exportación estática: apunta a las versiones
 * WebP que genera scripts/optimize-images.mjs (public/_img/<ruta>-<ancho>.webp).
 *
 * En desarrollo (`npm run dev`) se usa el archivo original, para que una foto
 * recién agregada se vea al instante sin tener que regenerar las versiones.
 * Cualquier otro archivo (SVG, rutas externas) se sirve tal cual.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = src.match(/^\/images\/(.+\.(?:jpe?g|png))$/i);
  if (!m || process.env.NODE_ENV === "development") return `${encodeURI(src)}?w=${width}`;
  return encodeURI(`/_img/${m[1]}-${width}.webp`);
}
