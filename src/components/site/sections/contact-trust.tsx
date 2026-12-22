"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { allies, type Ally } from "../allies";
import { Brush } from "../brush";
import { useScroller } from "../scroller-context";

/** "cards": tarjetas blancas sobre panel celeste · "wall": texto a la izquierda y muro de logos con líneas finas */
const LAYOUT: "cards" | "wall" = "cards";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function ContactTrust() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 80%" };
        gsap.from(".ct-head > *", { opacity: 0, y: 20, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: st });
        gsap.from(".ct-tile", {
          opacity: 0,
          y: 28,
          scale: 0.96,
          duration: 0.8,
          stagger: 0.07,
          delay: 0.15,
          ease: "power3.out",
          scrollTrigger: st,
        });
        gsap.from(".ct-brush", { clipPath: "inset(0 100% 0 0)", duration: 1, delay: 0.3, ease: "power2.inOut", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  const logo = (a: Ally, small = false) =>
    a.logo ? (
      <Image
        src={a.logo.src}
        alt={`Logo de ${a.name}`}
        width={a.logo.width}
        height={a.logo.height}
        sizes="200px"
        className={`w-auto object-contain transition-transform duration-500 group-hover:scale-105 ${
          a.logo.width / a.logo.height > 2.5
            ? small ? "h-7 md:h-8" : "h-8 md:h-10"
            : small ? "h-14 md:h-16" : "h-16 md:h-20"
        }`}
      />
    ) : (
      <span
        className={`grid place-items-center rounded-full bg-gradient-to-br from-[#d6ebf2] to-[#fbe0cf] font-medium tracking-tight text-[#00577a] transition-transform duration-500 group-hover:scale-105 ${
          small ? "size-14 text-[18px] md:size-16 md:text-[20px]" : "size-16 text-[20px] md:size-20 md:text-[24px]"
        }`}
      >
        {initials(a.name)}
      </span>
    );

  if (LAYOUT === "wall")
    return (
      <section ref={root} className="px-[18px] pb-24 pt-6">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <header className="ct-head min-w-0 px-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
              <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
              Alianzas
            </span>
            <h2 className="mt-5 text-balance text-[clamp(28px,3.6vw,48px)] font-medium leading-[1.06] tracking-tight">
              Empresas e instituciones que{" "}
              <span className="relative inline-block whitespace-nowrap px-[0.1em]">
                <Brush variant={0} id="ct-brush" className="ct-brush" />
                <span className="relative">confían</span>
              </span>{" "}
              en nosotros
            </h2>
            <p className="mt-5 max-w-[420px] text-[15px] leading-snug text-[#6f736d]">
              Acompañamos a sus equipos y comunidades con talleres, jornadas de bienestar y atención psicológica.
            </p>
            <a
              href="https://wa.me/573013191254?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20talleres%20para%20empresas"
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta mt-8 inline-flex items-center gap-3 rounded-full border border-ink/10 bg-white py-1.5 pl-5 pr-1.5 text-[13px] font-medium transition-colors hover:border-[#0080a5]/30"
            >
              ¿Tu empresa quiere sumarse?
              <span className="grid size-8 place-items-center rounded-full bg-[#0080a5] text-white transition-transform duration-300 group-hover/cta:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </a>
          </header>

          {/* muro de logos: celdas separadas por líneas finas */}
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-ink/[0.07] bg-ink/[0.07] md:grid-cols-3">
            {allies.map((a) => (
              <li
                key={a.name}
                className="ct-tile group relative flex min-h-[190px] flex-col py-6 md:aspect-[5/4] md:min-h-0 md:py-0 items-center justify-center gap-4 overflow-hidden bg-[#fdfefb] px-4 text-center"
              >
                {/* brillo suave al pasar el cursor */}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#e0eff4_0%,transparent_65%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="relative grid h-16 place-items-center md:h-20">{logo(a, true)}</div>
                <div className="relative">
                  <p className="text-[13px] font-medium leading-tight tracking-tight">{a.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink/45 transition-colors group-hover:text-[#0080a5]">{a.sector}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );

  return (
    <section ref={root} className="px-[18px] pb-24">
      <div className="mx-auto max-w-[1180px] rounded-[30px] bg-gradient-to-br from-[#e6f2f6] via-[#eef6f9] to-[#f6fafb] px-5 py-14 md:px-12 md:py-16">
        <header className="ct-head flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Alianzas
          </span>
          <h2 className="mt-5 text-balance text-[clamp(26px,3.4vw,44px)] font-medium leading-[1.08] tracking-tight">
            Empresas e instituciones que confían en nosotros
          </h2>
          <p className="mt-4 max-w-[520px] text-[15px] leading-snug text-[#6f736d]">
            Acompañamos a sus equipos y comunidades con talleres, jornadas de bienestar y atención psicológica.
          </p>
        </header>

        <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {allies.map((a) => (
            <li
              key={a.name}
              className="ct-tile group flex flex-col items-center justify-between gap-5 rounded-[22px] border border-white bg-white/80 px-4 pb-5 pt-8 text-center transition-[background-color,translate] duration-300 hover:-translate-y-1 hover:bg-white md:pt-10"
            >
              <div className="grid h-20 w-full place-items-center md:h-24">{logo(a)}</div>
              <div>
                <p className="text-[14px] font-medium leading-tight tracking-tight">{a.name}</p>
                <p className="mt-1 text-[12px] text-ink/45">{a.sector}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
