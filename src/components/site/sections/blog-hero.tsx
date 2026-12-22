"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const title = "Blog";
const lede = "Nueve Lunas";

/** Encabezado de la vista Blog. Las demás secciones se agregan debajo, en page.tsx. */
export function BlogHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 0.3, defaults: { ease: "power3.out" } })
          .from(".bh-word", { yPercent: 110, duration: 1.1, stagger: 0.09, ease: "power4.out" }, 0)
          .from(".bh-lede", { opacity: 0, y: 16, duration: 0.7 }, 0.45)
          .from(".bh-in", { opacity: 0, y: 16, duration: 0.7 }, 0.6);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-gradient-to-b from-[#f1f5ee] from-55% to-white px-6 pb-28 pt-[184px] md:px-16 md:pt-[216px]">
      <div className="mx-auto max-w-[1100px]">
        <h1 className="text-[clamp(56px,10vw,138px)] font-medium leading-[0.92] tracking-tight">
          <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
            <span className="bh-word inline-block">{title}</span>
          </span>
        </h1>
        <p className="bh-lede mt-3 text-[clamp(22px,2.8vw,36px)] leading-[1.2] tracking-tight text-ink/55 md:mt-4">
          {lede}
        </p>
        <p className="bh-in mt-8 max-w-[460px] text-[15px] leading-relaxed text-ink/70">
          Muy pronto encontrarás aquí artículos, guías y reflexiones sobre salud mental y bienestar.
        </p>
      </div>
    </section>
  );
}
