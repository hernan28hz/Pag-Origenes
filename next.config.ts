import type { NextConfig } from "next";

/**
 * Exportación estática (carpeta `out/`) para hosting "Sitio web PHP/HTML"
 * (Hostinger). No hay servidor Node: las imágenes se optimizan al compilar,
 * la redirección "/" → "/es/" la hace `public/.htaccess` y el formulario
 * se envía con `public/api/contact.php`.
 *
 * En desarrollo (`npm run dev`) no existe el .htaccess, así que la
 * redirección "/" → "/es/" se declara aquí solo para ese modo.
 */
const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    // Versiones WebP por ancho generadas por scripts/optimize-images.mjs.
    // Si cambias estos anchos, cambia también WIDTHS en ese script.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 1080, 1600, 2200],
    imageSizes: [256, 384],
  },
  ...(isDev
    ? {
        async redirects() {
          return [{ source: "/", destination: "/es/", permanent: false }];
        },
      }
    : { output: "export" as const }),
};

export default nextConfig;
