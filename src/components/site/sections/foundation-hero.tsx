"use client";

import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Brush } from "../brush";
import { useScroller } from "../scroller-context";

const titleLines: { t: string; brush?: boolean }[][] = [
  [{ t: "Una" }, { t: "fundación" }, { t: "para" }],
  [{ t: "cada etapa", brush: true }, { t: "de" }, { t: "la" }, { t: "vida" }],
];

/** Encabezado centrado de la vista Fundación: frase, descripción corta y botón a los documentos. */
export function FoundationHero() {
  const root = useRef<HTMLElement>(null);
  const { scroller, scrollTo } = useScroller();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 0.3, defaults: { ease: "power3.out" } })
          .from(".fdh-word", { yPercent: 110, duration: 1.1, stagger: 0.09, ease: "power4.out" }, 0)
          .from(".fdh-brush", { clipPath: "inset(0 100% 0 0)", duration: 1, ease: "power2.inOut" }, 0.7)
          .from(".fdh-in", { opacity: 0, y: 16, duration: 0.8, stagger: 0.1 }, 0.4);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // el scroll ocurre dentro de la tarjeta, así que se calcula la posición respecto a ella
  const goToDocuments = (e: React.MouseEvent) => {
    const target = document.getElementById("documentos");
    if (!scroller || !target) return;
    e.preventDefault();
    scrollTo(target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop);
  };

  return (
    <section ref={root} className="bg-gradient-to-b from-[#e0eff4] to-[#fdfefb] px-6 pb-12 pt-[128px] text-center md:pb-16 md:pt-[148px]">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center">
        <span className="fdh-in inline-flex items-center gap-2 rounded-full bg-white/70 py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
          <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
          Fundación Nueve Lunas
        </span>

        <h1 className="mt-5 text-[min(8.2vw,40px)] md:text-[clamp(46px,6vw,86px)] font-semibold leading-[1.04] tracking-[-0.04em]">
          {titleLines.map((line, row) => (
            <span key={row} className="block">
              {line.map(({ t, brush }, i) => (
                <span key={t}>
                  {i > 0 && " "}
                  <span className="-mb-[0.14em] inline-block overflow-hidden whitespace-nowrap pb-[0.14em] align-bottom">
                    <span className={`fdh-word relative inline-block ${brush ? "px-[0.14em]" : ""}`}>
                      {brush && <Brush variant={0} id="fdh-brush" className="fdh-brush" />}
                      <span className="relative">{t}</span>
                    </span>
                  </span>
                </span>
              ))}{" "}
            </span>
          ))}
        </h1>

        <p className="fdh-in mt-5 max-w-[540px] text-balance text-[15.5px] leading-relaxed text-ink/65 md:text-[17px]">
          Somos una fundación sin ánimo de lucro, creada en Pereira en 2012 para acompañar la salud mental y física de
          niñas, niños, adolescentes, gestantes y familias.
        </p>

        <div className="fdh-in mt-7">
          <a
            href="#documentos"
            onClick={goToDocuments}
            className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0080a5] pl-5 pr-1.5 text-[13px] font-medium text-white shadow-[0_12px_28px_-12px_rgba(0,128,165,0.8)] transition-[scale] hover:scale-[1.03]"
          >
            Ver documentos
            <span className="grid size-8 place-items-center rounded-full bg-white text-[#0080a5]">
              <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" strokeWidth={1.8} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
