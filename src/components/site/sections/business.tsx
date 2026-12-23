"use client";

import { useRef, useState } from "react";
import { ArrowRight, Coffee, Ear, LifeBuoy, MessagesSquare, Presentation, Tent, type LucideIcon } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Brush } from "../brush";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

const WHATSAPP = `https://wa.me/573013191254?text=${encodeURIComponent("Hola, quiero solicitar un plan de bienestar para mi equipo")}`;

// Los nombres vienen del cliente; las descripciones cortas son propuestas y están por confirmar.
const options: { title: string; text: string; icon: LucideIcon; photo: { src: string; alt: string; position: string } }[] = [
  {
    title: "Zona de escucha",
    text: "Un espacio para hablar con confianza, sin salir del trabajo.",
    icon: Ear,
    photo: { src: "/images/workshop-blindfold-listening.webp", alt: "Participantes con los ojos vendados durante un ejercicio de escucha", position: "80% 40%" },
  },
  {
    title: "Terapia breve",
    text: "Atención 1 a 1, enfocada en lo que cada persona necesita hoy.",
    icon: MessagesSquare,
    photo: { src: "/images/therapy-talk.webp", alt: "Una profesional conversa con una persona en consulta", position: "50% 40%" },
  },
  {
    title: "Pausas activas psicoeducativas",
    text: "Momentos cortos para soltar tensión y aprender a cuidarse.",
    icon: Coffee,
    photo: { src: "/images/hero-workshop.webp", alt: "Participantes con los ojos cerrados durante una pausa al aire libre", position: "38% 50%" },
  },
  {
    title: "Estaciones y experiencias",
    text: "Actividades vivenciales para sentir, compartir y reconectar.",
    icon: Tent,
    photo: { src: "/images/workshop-writing-note.webp", alt: "Un participante escribe en una nota durante una actividad", position: "50% 60%" },
  },
  {
    title: "Talleres",
    text: "Habilidades para comunicarse mejor y manejar el estrés.",
    icon: Presentation,
    photo: { src: "/images/company-team-workshop.webp", alt: "Facilitador de Nueve Lunas en un taller con trabajadores de una empresa", position: "46% 50%" },
  },
  {
    title: "Primeros auxilios psicológicos",
    text: "Apoyo oportuno cuando el equipo vive un momento difícil.",
    icon: LifeBuoy,
    photo: { src: "/images/outreach-route-guidance.webp", alt: "Una profesional orienta a una mujer mayor", position: "50% 30%" },
  },
];

const promises = ["Plan a la medida", "En tu empresa", "Informe sin datos personales"];

/** Segundos que se queda cada opción antes de pasar sola a la siguiente. */
const STEP_SECONDS = 5;

/**
 * Bienestar para empresas: lista grande de opciones y una foto que cambia con la opción activa.
 * Avanza sola todo el tiempo que está a la vista; al elegir una opción salta a ella y sigue desde ahí.
 */
export function Business() {
  const root = useRef<HTMLElement>(null);
  const step = useRef<gsap.core.Tween | null>(null);
  const visible = useRef(false);
  const { scroller } = useScroller();
  const [active, setActive] = useState(0);

  const syncStep = () => step.current?.paused(!visible.current);

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".bz-head > *", {
          opacity: 0,
          y: 24,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, scroller, start: "top 75%" },
        });
        const st = { trigger: ".bz-body", scroller, start: "top 80%" };
        gsap.from(".bz-media", { clipPath: "inset(100% 0 0 0 round 30px)", duration: 1.3, ease: "expo.out", scrollTrigger: st });
        gsap.from(".bz-row", { opacity: 0, y: 24, duration: 0.8, stagger: 0.07, delay: 0.2, ease: "power3.out", scrollTrigger: st });
        ScrollTrigger.create({
          trigger: ".bz-body",
          scroller,
          start: "top 70%",
          end: "bottom 30%",
          onToggle: (self) => {
            visible.current = self.isActive;
            syncStep();
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  // la línea de la opción activa se llena y, al terminar, pasa a la siguiente
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        step.current = gsap.fromTo(
          `[data-row="${active}"] .bz-bar`,
          { scaleX: 0 },
          { scaleX: 1, duration: STEP_SECONDS, ease: "none", paused: true, onComplete: () => setActive((active + 1) % options.length) },
        );
        syncStep();
        return () => {
          step.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="empresas" className="w-full px-[18px] py-24">
      <div className="mx-auto max-w-[1320px]">
        <header className="bz-head mx-auto flex max-w-[820px] flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Para empresas
          </span>
          <h2 className="mt-5 text-balance text-[clamp(34px,4.8vw,66px)] font-semibold leading-[1.04] tracking-[-0.035em]">
            Cuidar a tu gente también es{" "}
            <span className="relative inline-block whitespace-nowrap px-[0.1em]">
              <Brush variant={0} id="bz-brush" className="pt-brush" />
              <span className="relative">cuidar</span>
            </span>{" "}
            tu empresa
          </h2>
          <p className="mt-5 max-w-[520px] text-balance text-[15.5px] leading-[1.7] text-ink/65">
            Bienestar emocional y programas de salud mental que apoyan la gestión del riesgo psicosocial en tu SG-SST.
          </p>
        </header>

        <div
          className="bz-body mt-12 grid items-stretch gap-8 md:mt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16"
        >
          <figure className="bz-media relative h-[300px] overflow-hidden rounded-[30px] sm:h-[420px] lg:h-auto lg:min-h-[600px]">
            {options.map(({ title, photo }, i) => (
              // solo se disuelve, sin moverse ni hacer zoom
              <div
                key={title}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-opacity duration-[1800ms] ease-in-out motion-reduce:transition-none ${i === active ? "opacity-100" : "opacity-0"}`}
              >
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  position={photo.position}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="absolute inset-0"
                />
              </div>
            ))}
            <div aria-hidden className="absolute inset-x-0 bottom-0 z-[3] h-2/5 bg-gradient-to-t from-black/45 to-transparent" />
            <figcaption className="absolute z-[4] inset-x-4 bottom-4 flex flex-wrap gap-2 md:inset-x-6 md:bottom-6">
              {promises.map((p) => (
                <span key={p} className="rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
                  {p}
                </span>
              ))}
            </figcaption>
          </figure>

          <div className="flex flex-col justify-between">
            <ul>
              {options.map(({ title, text, icon: Icon }, i) => {
                const on = i === active;
                return (
                  <li key={title} data-row={i} className="bz-row relative border-b border-ink/10">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(i)}
                      className="group flex w-full cursor-pointer items-center gap-4 px-1 py-[18px] text-left md:gap-6"
                    >
                      <span
                        className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-[900ms] ${
                          on ? "bg-[#0080a5] text-white" : "bg-white text-[#0080a5] group-hover:bg-[#e0eff4]"
                        }`}
                      >
                        <Icon className="size-[18px]" strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[clamp(19px,1.9vw,26px)] font-medium leading-[1.15] tracking-[-0.02em] transition-colors duration-[900ms] ${
                            on ? "text-ink" : "text-ink/50 group-hover:text-ink/80"
                          }`}
                        >
                          {title}
                        </span>
                        <span className={`mt-1 block text-[14px] leading-snug transition-colors duration-[900ms] ${on ? "text-ink/70" : "text-ink/55"}`}>{text}</span>
                      </span>
                    </button>
                    <span
                      aria-hidden
                      className={`bz-bar absolute inset-x-0 -bottom-px h-[2px] origin-left rounded-full bg-[#0080a5] transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}
                    />
                  </li>
                );
              })}
            </ul>

            {/* cierre: programas a la medida y botón */}
            <div className="bz-row mt-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[18px] font-medium leading-tight tracking-tight">Programas a tu medida</h3>
                <p className="mt-1 max-w-[280px] text-[13.5px] leading-snug text-ink/60">Cuéntanos qué necesita tu equipo y armamos el plan contigo.</p>
              </div>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="group/cta inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-[#0080a5] pl-5 pr-2 text-[13.5px] font-medium text-white transition-[scale] hover:scale-[1.03]"
              >
                Solicitar un plan para mi equipo
                <span className="grid size-8 place-items-center rounded-full bg-white text-[#0080a5] transition-transform duration-300 group-hover/cta:translate-x-0.5">
                  <ArrowRight className="size-3.5" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
