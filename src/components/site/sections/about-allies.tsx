"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { allies } from "../allies";
import { Brush } from "../brush";
import { useScroller } from "../scroller-context";

// aquí no van los logos provisionales
const shown = allies.filter((a) => !a.placeholder);

/** Aliados en Conócenos: logos sueltos sobre el fondo de la página, separados por líneas finas (sin panel ni tarjetas). */
export function AboutAllies() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, scroller, start: "top 78%" } })
          .from(".al-head > *", { opacity: 0, y: 20, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0)
          .from(".al-brush", { clipPath: "inset(0 100% 0 0)", duration: 1, ease: "power2.inOut" }, 0.35)
          .from(".al-line", { scaleY: 0, transformOrigin: "top", duration: 1.2, stagger: 0.1, ease: "expo.out" }, 0.2)
          .from(".al-logo", { opacity: 0, y: 16, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.3);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-6 pb-32 pt-10 md:px-[46px]">
      <div className="grid items-center gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <header className="al-head">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Alianzas
          </span>
          <h2 className="mt-4 text-[clamp(32px,3.6vw,50px)] font-semibold leading-[1.05] tracking-[-0.03em]">
            <span className="relative -ml-[0.1em] inline-block whitespace-nowrap px-[0.1em]">
              <Brush variant={0} id="al-brush" className="al-brush" />
              <span className="relative">Confían</span>
            </span>{" "}
            en nosotros
          </h2>
          <p className="mt-3 max-w-[400px] text-[15px] leading-relaxed text-ink/60">
            Acompañamos a sus equipos y comunidades con talleres, jornadas de bienestar y atención psicológica.
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-y-12 md:grid-cols-4">
          {shown.map((a, i) => (
            <li key={a.name} className="group relative flex flex-col items-center px-4 text-center">
              {/* en móvil hay dos por fila: la línea solo va antes del segundo */}
              <span
                aria-hidden
                className={`al-line absolute inset-y-0 left-0 w-px bg-ink/10 ${i % 2 === 0 ? "hidden md:block" : ""} ${i === 0 ? "md:hidden lg:block" : ""}`}
              />
              <div className="al-logo flex flex-col items-center">
                <div className="grid h-[88px] place-items-center">
                  {a.logo ? (
                    <Image
                      src={a.logo.src}
                      alt=""
                      width={a.logo.width}
                      height={a.logo.height}
                      sizes="160px"
                      className="h-[72px] w-auto object-contain opacity-80 transition-[opacity,scale] duration-500 group-hover:scale-105 group-hover:opacity-100"
                    />
                  ) : (
                    // sin logo: el nombre hace de marca
                    <span className="text-[24px] font-semibold leading-[1.05] tracking-tight text-ink/65 transition-colors duration-500 group-hover:text-[#0080a5]" aria-hidden>
                      {a.name}
                    </span>
                  )}
                </div>
                <p className={a.logo ? "mt-4 text-[13px] text-ink/50" : "sr-only"}>{a.name}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
