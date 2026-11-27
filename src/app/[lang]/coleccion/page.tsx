import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale } from "@/content/site";
import { pageMetadata } from "@/lib/page-meta";
import { Footer } from "@/components/Footer";
import { Alquimia } from "@/components/Alquimia";
import { AlquimiaIntro } from "@/components/AlquimiaIntro";

export function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return pageMetadata(params, "coleccion");
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <main id="contenido">
        <Alquimia dict={dict} locale={lang} />
        <AlquimiaIntro dict={dict} />
      </main>
      <Footer dict={dict} locale={lang} standalone />
    </>
  );
}
