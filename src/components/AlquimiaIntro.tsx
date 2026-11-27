import type { Dictionary } from "@/content";
import { AlchemySymbol, type ElementKey } from "./AlchemySymbol";
import { SplitLines } from "./SplitLines";

/**
 * Sección descriptiva de Alquimia (fondo blanco) bajo el carrusel de
 * fotografías. Texto bilingüe: español principal, inglés secundario.
 * El contenido se edita en es.ts / en.ts → alquimia.intro.
 */
export function AlquimiaIntro({ dict }: { dict: Dictionary }) {
  const a = dict.alquimia;
  const t = a.intro;
  return (
    <section className="alqi section wrap" data-header="light" aria-labelledby="alqi-title">
      <div className="alqi__grid">
        <div className="alqi__head">
          <span className="eyebrow alqi__eyebrow" data-reveal>
            {t.eyebrow}
          </span>
          <SplitLines id="alqi-title" text={t.title} className="display display--lg" />
          <p className="alqi__title-alt" lang="en" data-reveal style={{ ["--d" as string]: "200ms" }}>
            {t.titleAlt}
          </p>
        </div>

        <div className="alqi__copy">
          <p className="lead alqi__text" data-reveal style={{ ["--d" as string]: "250ms" }}>
            {t.text}
          </p>
          <p className="alqi__text-alt" lang="en" data-reveal style={{ ["--d" as string]: "350ms" }}>
            {t.textAlt}
          </p>
        </div>
      </div>

      <ul className="alqi__elements" data-reveal style={{ ["--d" as string]: "450ms" }}>
        {a.elements.map((el) => (
          <li key={el.key} className="alqi__el" data-el={el.key}>
            <AlchemySymbol el={el.key as ElementKey} className="alqi__glyph" />
            <b>{el.name}</b>
            <span>
              {el.place}, {el.country}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
