"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useScroller } from "./scroller-context";

/** Tonos muy claros (azul, blanco, lavanda del logo) por los que pasa el fondo, sección a sección. */
const TONES = ["#fdfefb", "#f4f2fb", "#f4f2fb", "#eef6f9", "#ffffff", "#f4f2fb", "#eef6f9", "#fdfefb"];

/**
 * Fondo continuo para una página: el color de fondo pasa suavemente de un tono claro a otro
 * según la sección visible, con brillos difuminados que cruzan entre secciones.
 * Envuelve el contenido de la página.
 */
export function PageThread({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // el pincelazo de cada título se pinta de izquierda a derecha al llegar a la sección
        gsap.utils.toArray<SVGElement>(".pt-brush").forEach((el) => {
          gsap.from(el, {
            clipPath: "inset(0 100% 0 0)",
            duration: 1,
            ease: "power2.inOut",
            scrollTrigger: { trigger: el, scroller, start: "top 82%" },
          });
        });
        // el fondo cambia de tono suavemente según la sección que está en el centro de la pantalla
        const sections = Array.from(root.current?.children ?? []).filter((el) => !el.hasAttribute("aria-hidden"));
        sections.forEach((sec, i) => {
          ScrollTrigger.create({
            trigger: sec,
            scroller,
            start: "top 60%",
            end: "bottom 60%",
            onToggle: (self) => {
              if (self.isActive) gsap.to(root.current, { backgroundColor: TONES[i % TONES.length], duration: 1.2, ease: "power2.out", overwrite: "auto" });
            },
          });
        });
        gsap.utils.toArray<HTMLElement>(".pt-glow").forEach((el, i) => {
          gsap.to(el, {
            yPercent: i % 2 ? -30 : 30,
            ease: "none",
            scrollTrigger: { trigger: root.current, scroller, start: "top bottom", end: "bottom top", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <div ref={root} className="relative isolate bg-[#fdfefb]">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="pt-glow absolute -left-[10%] top-[14%] size-[520px] rounded-full bg-[#cfe8f1] opacity-70 blur-[110px]" />
        <div className="pt-glow absolute -right-[12%] top-[34%] size-[480px] rounded-full bg-[#d6ebf2] opacity-60 blur-[110px]" />
        <div className="pt-glow absolute -left-[8%] top-[58%] size-[460px] rounded-full bg-[#dcd6f5] opacity-50 blur-[110px]" />
        <div className="pt-glow absolute -right-[10%] top-[80%] size-[520px] rounded-full bg-[#cfe8f1] opacity-70 blur-[110px]" />
      </div>
      {children}
    </div>
  );
}
