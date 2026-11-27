import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { getDictionary } from "@/content";
import { SITE_URL, brandImages, isLocale, locales } from "@/content/site";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/MotionProvider";
import { NavProgress } from "@/components/NavProgress";
import { Preloader } from "@/components/Preloader";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#1e140c",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: d.meta.title,
    description: d.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: { es: "/es", en: "/en", "x-default": "/es" },
    },
    openGraph: {
      type: "website",
      siteName: "Orígenes Coffee",
      title: d.meta.title,
      description: d.meta.description,
      locale: lang === "es" ? "es_CO" : "en_US",
      images: [{ url: brandImages.share, alt: "Orígenes Coffee" }],
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description, images: [brandImages.share] },
  };
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Orígenes Coffee",
    url: `${SITE_URL}/${lang}`,
    logo: `${SITE_URL}${encodeURI(brandImages.logo)}`,
    foundingDate: "2017",
    description: dict.meta.description,
  };

  return (
    <html lang={lang} className={`${poppins.variable} no-js`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Preloader />
        <NavProgress />
        <a className="skip-link" href="#contenido">
          {dict.a11y.skip}
        </a>
        <Header dict={dict} locale={lang} />
        {children}
        <WhatsAppFloat dict={dict} />
        <MotionProvider />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
