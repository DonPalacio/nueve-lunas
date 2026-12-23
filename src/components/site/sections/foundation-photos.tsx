"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

/** Fotos entregadas por la empresa (ninguna de banco de imágenes). `width` da el ritmo de la fila. */
const photos = [
  { src: "/images/cta-team-group.webp", alt: "Equipo de Nueve Lunas sentado en unas escalinatas al aire libre", position: "50% 40%", width: "w-[300px] md:w-[520px]" },
  { src: "/images/outreach-route-guidance.webp", alt: "Una profesional orienta a una mujer mayor durante una jornada en la calle", position: "50% 25%", width: "w-[190px] md:w-[300px]" },
  { src: "/images/hero-workshop.webp", alt: "Participantes con los ojos cerrados durante un encuentro grupal", position: "40% 50%", width: "w-[290px] md:w-[500px]" },
  { src: "/images/workshop-writing-note.webp", alt: "Un participante escribe en una nota durante un taller", position: "50% 60%", width: "w-[180px] md:w-[280px]" },
  { src: "/images/company-team-workshop.webp", alt: "Taller con trabajadores de una empresa", position: "50% 45%", width: "w-[280px] md:w-[460px]" },
  { src: "/images/maternity-course-faces.webp", alt: "Dos mujeres embarazadas ríen durante un encuentro de Nueve Lunas", position: "50% 40%", width: "w-[240px] md:w-[380px]" },
];

/** Línea de fotos que se desliza despacio; se detiene con el mouse encima. */
export function FoundationPhotos() {
  const root = useRef<HTMLElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(root.current, { opacity: 0, y: 40, duration: 1.1, delay: 0.7, ease: "power3.out" });
        // dos copias iguales: al correr media pista el bucle no se nota
        const tween = gsap.to(".fp-track", { xPercent: -50, duration: 70, ease: "none", repeat: -1 });
        loop.current = tween;
        ScrollTrigger.create({
          trigger: root.current,
          scroller,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
        });
        return () => {
          loop.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  const setSpeed = (v: number) => {
    if (loop.current) gsap.to(loop.current, { timeScale: v, duration: 0.6, ease: "power2.out", overwrite: true });
  };

  return (
    <section
      ref={root}
      aria-label="Fotos de la fundación"
      onPointerEnter={(e) => e.pointerType === "mouse" && setSpeed(0)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setSpeed(1)}
      className="no-scrollbar overflow-hidden motion-reduce:overflow-x-auto"
    >
      <div className="fp-track flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className={`flex gap-3 pr-3 md:gap-4 md:pr-4 ${copy === 1 ? "motion-reduce:hidden" : ""}`}>
            {photos.map((p) => (
              <li key={p.src} className={`shrink-0 ${p.width}`}>
                <Photo
                  src={p.src}
                  alt={copy === 1 ? "" : p.alt}
                  position={p.position}
                  sizes="(min-width: 768px) 520px, 300px"
                  className="h-[220px] rounded-[22px] md:h-[360px] md:rounded-[26px]"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
