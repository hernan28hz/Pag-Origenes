/**
 * DATOS EDITABLES DEL SITIO
 * ─────────────────────────────────────────────────────────────────────
 * Todo lo que es información corporativa (contactos, equipo, redes,
 * imágenes) vive aquí. Los textos traducibles viven en es.ts / en.ts.
 *
 * Regla: lo que está en `null` es información PENDIENTE de casa matriz.
 * El sitio la muestra como "por confirmar" sin inventar nada.
 */

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Dominio definitivo (para SEO / Open Graph). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/**
 * WhatsApp corporativo.
 * Número internacional sin "+" ni espacios. Mientras sea null, el botón
 * flotante ofrece hablar directamente con los contactos comerciales.
 */
export const CORPORATE_WHATSAPP: string | null =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || null;

/**
 * Páginas independientes del sitio (además del inicio).
 * El inicio contiene Hero + Orígenes + Portafolio.
 */
export const pageSlugs = ["nosotros", "experiencia", "coleccion", "contacto"] as const;
export type PageSlug = (typeof pageSlugs)[number];

/**
 * Convierte un href del diccionario en una ruta del idioma:
 *  ""            → /es
 *  "#origenes"   → /es#origenes   (sección del inicio)
 *  "nosotros"    → /es/nosotros
 */
export function localHref(locale: Locale, href: string) {
  if (!href) return `/${locale}`;
  if (href.startsWith("#")) return `/${locale}${href}`;
  return `/${locale}/${href}`;
}

export function waLink(number: string, message?: string) {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export type CountryKey = "colombia" | "ecuador" | "panama";

export type TeamMember = {
  id: string;
  /** Clave del cargo en el diccionario (team.roles). */
  roleKey: "manager" | "technical" | "commercial" | "operations";
  name: string | null;
  photo: string | null;
  country: CountryKey | null;
  /** Teléfono en formato visible. */
  phoneDisplay: string | null;
  /** Teléfono internacional sin "+" (para tel: y wa.me). */
  phone: string | null;
  email: string | null;
};

/** Grupo económico / equipo. Completar los campos null cuando se confirmen. */
export const team: TeamMember[] = [
  {
    id: "gerente",
    roleKey: "manager",
    name: null,
    photo: null,
    country: null,
    phoneDisplay: null,
    phone: null,
    email: null,
  },
  {
    id: "director-tecnico",
    roleKey: "technical",
    name: null,
    photo: null,
    country: null,
    phoneDisplay: null,
    phone: null,
    email: null,
  },
  {
    id: "directora-comercial",
    roleKey: "commercial",
    name: "Erika Ortiz Guarín",
    photo: "/images/equipo/erika-ortiz.png",
    country: "panama",
    phoneDisplay: "+507 6586 6357",
    phone: "50765866357",
    email: null,
  },
  {
    id: "director-operaciones",
    roleKey: "operations",
    name: "Diego Portilla",
    photo: "/images/equipo/diego-portilla.png",
    country: "colombia",
    phoneDisplay: "+57 314 813 4166",
    phone: "573148134166",
    email: null,
  },
];

/** Contactos comerciales visibles en la sección de contacto y en WhatsApp. */
export const commercialContacts = ["director-operaciones", "directora-comercial"]
  .map((id) => team.find((m) => m.id === id)!)
  .filter(Boolean);

/**
 * Número que abre el botón flotante de WhatsApp.
 * Usa el corporativo (NEXT_PUBLIC_WHATSAPP_NUMBER) si existe; mientras
 * tanto, el de la Directora Comercial. Cambiar el id si debe ser otra persona.
 */
const WHATSAPP_FALLBACK_MEMBER = "directora-comercial";
export const WHATSAPP_NUMBER: string | null =
  CORPORATE_WHATSAPP ?? team.find((m) => m.id === WHATSAPP_FALLBACK_MEMBER)?.phone ?? null;

/**
 * Redes sociales: pendientes de información de casa matriz.
 * Formato: { label: "Instagram", href: "https://instagram.com/..." }
 */
export const socialLinks: { label: string; href: string }[] = [];

/* ══════════════════════════════════════════════════════════════════
 *  IMÁGENES DEL SITIO — organizadas por página y sección
 *
 *  Cada sección tiene sus propias rutas: cambiar una foto aquí solo
 *  afecta a esa sección. Para reutilizar una foto en otra sección,
 *  copia la misma ruta.
 *
 *  · Los archivos van en  public/images/...  y la ruta se escribe
 *    sin "public", empezando por "/images/...".
 *  · En el servidor importan las mayúsculas: ".JPG" no es ".jpg".
 *  · Tamaño recomendado: lado mayor ~2200 px, JPG optimizado.
 * ══════════════════════════════════════════════════════════════════ */

/* ─── MARCA (todo el sitio) ─────────────────────────────────────── */
export const brandImages = {
  logo: "/images/logo_origenesBlanco.png", // logo completo (hero, footer, Google)
  mark: "/images/logo-icono.png", // ícono solo (cierre, equipo)
  share: "/images/BgPrincipal.JPG", // vista previa al compartir el enlace (WhatsApp, redes)
} as const;

/* ─── INICIO · Portada animada (Hero) ───────────────────────────────
 * Se muestran en este orden al hacer scroll.
 * position = punto de enfoque de la foto ("horizontal vertical").   */
export const heroImages = [
  { src: "/images/BgPrincipal.JPG", position: "50% 60%" },
  { src: "/images/montana-cafe.jpg", position: "50% 50%" },
  { src: "/images/cosecha-cafe.jpg", position: "45% 45%" },
  { src: "/images/Seleccion_prep.jpg", position: "50% 40%" },
  { src: "/images/cafe_2tasas.JPG", position: "50% 55%" },
];

/* ─── INICIO · Orígenes / Presencia (una foto por país) ─────────── */
export const countryImages: Record<CountryKey, string> = {
  colombia: "/images/finca_Colombia.jpg",
  ecuador: "/images/finca_Ecuador.JPG",
  panama: "/images/finca_Panama.jpg",
};

/* ─── INICIO · Colección (una foto por variedad) ────────────────── */
export const varietyImages = {
  caturra: "/images/caturra.jpg",
  catuai: "/images/Catuai.jpg",
  geisha: "/images/fruto-cafe.jpg",
} as const;

/* ─── INICIO · Cierre (fondo de la última sección) ──────────────── */
export const closingImages = {
  background: "/images/sifon-servicio.jpg",
} as const;

/* ─── NOSOTROS · Quiénes somos (collage) ────────────────────────── */
export const aboutImages = {
  main: "/images/montana-cafe.jpg", // foto grande
  producer: "/images/Productores.jpg", // mediana, pie "productor"
  selection: "/images/seleccion.JPG", // pequeña, pie "selección"
} as const;

/* ─── NOSOTROS · Misión y visión ────────────────────────────────── */
export const missionImages = {
  mission: "/images/mision1.JPG",
  vision: "/images/catacion.jpg",
} as const;

/* ─── NOSOTROS · Personas ───────────────────────────────────────── */
export const peopleImages = {
  cover: "/images/portasa2.jpg", // portada a ancho completo
  strip1: "/images/cosecha-cafe.jpg", // franja, foto izquierda
  strip2: "/images/montana-cafe.jpg", // franja, foto derecha
} as const;

/* ─── NOSOTROS / EXPERIENCIA · Equipo ───────────────────────────────
 * Las fotos de cada persona están arriba, en `team` (campo photo).  */

/* ─── ALQUIMIA · Elementos ──────────────────────────────────────────
 * Provisionales (licencia Unsplash — ver README). Reemplazar por las
 * fotos autorizadas de cada territorio cuando existan.             */
export const elementImages = {
  fire: "/images/alquimia/fuego.jpg",
  water: "/images/alquimia/agua.jpg",
  earth: "/images/alquimia/tierra.jpg",
  air: "/images/alquimia/aire.jpg",
} as const;

/* ─── PIE DE PÁGINA (todas las páginas) ─────────────────────────── */
export const footerImages = {
  background: "/images/jarra-aeropress.jpg",
} as const;
