"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";

// Aliados de ejemplo: reemplazar por los reales (y sus logos) antes de publicar.
const allies = [
  "Instituto Raíces",
  "Red Comunitaria Horizonte",
  "Clínica Buena Vida",
  "Universidad del Sur",
  "Grupo Empresarial Aurora",
  "Fundación Manos Abiertas",
];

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
        gsap.from(".ct-chip", { opacity: 0, y: 16, duration: 0.6, stagger: 0.06, delay: 0.1, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-[18px] pb-24">
      <div className="mx-auto max-w-[1040px] rounded-[22px] bg-panel px-8 py-14 md:px-14">
        <header className="ct-head flex flex-col items-center text-center">
          <span className="rounded-full bg-white px-4 py-1.5 text-[12px]">Alianzas</span>
          <h2 className="mt-5 max-w-[480px] text-[clamp(24px,2.8vw,34px)] font-medium leading-[1.12] tracking-tight">
            Instituciones que confían en nosotros
          </h2>
          <p className="mt-3 max-w-[460px] text-[14px] leading-snug text-[#8e928c]">
            Trabajamos junto a organizaciones que comparten nuestro compromiso con el bienestar emocional.
          </p>
        </header>

        <ul className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {allies.map((name) => (
            <li
              key={name}
              className="ct-chip rounded-full border border-ink/10 bg-white px-5 py-2.5 text-[14px] tracking-tight text-ink/55"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
