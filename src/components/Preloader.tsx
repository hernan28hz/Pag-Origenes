"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { brandImages } from "@/content/site";

/** Evento que se emite cuando la pantalla de carga se retira. */
export const PRELOADER_DONE = "origenes:ready";
const SEEN_KEY = "origenes-intro";
const MIN_MS = 900; // tiempo mínimo visible, para que la animación no parpadee
const MAX_MS = 4000; // nunca bloquea más que esto, aunque la red sea lenta

/**
 * Pantalla de carga de la primera visita (una vez por sesión del navegador).
 * - Un script en línea decide antes del primer pintado si se muestra, así
 *   que en las visitas siguientes no aparece ni un instante.
 * - Se retira cuando la fuente y las imágenes principales (las marcadas con
 *   `priority`) están listas, con transición suave.
 * - Los cambios de sección no la vuelven a mostrar: el layout no se recarga.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("is-preloading")) {
      setGone(true);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let done = false;
    const timers: number[] = [];

    const finish = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, (reduced ? 200 : MIN_MS) - (performance.now() - t0));
      timers.push(
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(SEEN_KEY, "1");
          } catch {}
          ref.current?.classList.add("is-done");
          html.classList.remove("is-preloading");
          window.dispatchEvent(new Event(PRELOADER_DONE));
          timers.push(window.setTimeout(() => setGone(true), 900));
        }, wait),
      );
    };

    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]'));
    const imagesReady = Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((r) => {
              img.addEventListener("load", () => r(), { once: true });
              img.addEventListener("error", () => r(), { once: true });
            }),
      ),
    );
    Promise.all([document.fonts?.ready, imagesReady]).then(finish, finish);
    timers.push(window.setTimeout(finish, MAX_MS));

    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  if (gone) return null;

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{document.documentElement.classList.add(sessionStorage.getItem("${SEEN_KEY}")?"no-preloader":"is-preloading")}catch(e){document.documentElement.classList.add("is-preloading")}`,
        }}
      />
      <noscript>
        <style>{".preloader{display:none!important}"}</style>
      </noscript>
      <div ref={ref} className="preloader" aria-hidden="true">
        <div className="preloader__inner">
          <Image className="preloader__logo" src={brandImages.logo} alt="" width={856} height={291} priority sizes="210px" />
          <span className="preloader__line">
            <i />
          </span>
        </div>
      </div>
    </>
  );
}
