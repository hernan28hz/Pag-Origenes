"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Respuesta inmediata al cambiar de sección: al hacer clic en un enlace
 * interno se marca <html class="is-navigating"> (cursor de espera y barra
 * dorada fina arriba). La barra solo llega a verse si la sección tarda más
 * de ~120 ms; en navegaciones instantáneas no aparece.
 */
export function NavProgress() {
  const pathname = usePathname();

  // Llegó la nueva sección: completar la barra y ocultarla.
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("is-navigating")) return;
    html.classList.remove("is-navigating");
    html.classList.add("is-nav-done");
    const t = window.setTimeout(() => html.classList.remove("is-nav-done"), 450);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    let safety = 0;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      const html = document.documentElement;
      html.classList.remove("is-nav-done");
      html.classList.add("is-navigating");
      clearTimeout(safety);
      safety = window.setTimeout(() => html.classList.remove("is-navigating"), 10000);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimeout(safety);
    };
  }, []);

  return (
    <div className="navprogress" aria-hidden="true">
      <i />
    </div>
  );
}
