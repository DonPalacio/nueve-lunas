"use client";

import { useRef } from "react";
import {
  ArrowRight,
  Coffee,
  Ear,
  LifeBuoy,
  MessagesSquare,
  Presentation,
  Sparkles,
  Tent,
  type LucideIcon,
} from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Brush } from "../brush";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

const WHATSAPP = `https://wa.me/573013191254?text=${encodeURIComponent("Hola, quiero solicitar un plan de bienestar para mi equipo")}`;

// Los nombres vienen del cliente; las descripciones cortas son propuestas y están por confirmar.
const options: { title: string; text: string; icon: LucideIcon; bg: string }[] = [
  { title: "Zona de escucha", text: "Un espacio para hablar con confianza, sin salir del trabajo.", icon: Ear, bg: "bg-[#e0eff4]" },
  { title: "Terapia breve", text: "Atención 1 a 1, enfocada en lo que cada persona necesita hoy.", icon: MessagesSquare, bg: "bg-[#fdeee4]" },
  { title: "Pausas activas psicoeducativas", text: "Momentos cortos para soltar tensión y aprender a cuidarse.", icon: Coffee, bg: "bg-[#ece8f9]" },
  { title: "Estaciones y experiencias", text: "Actividades vivenciales para sentir, compartir y reconectar.", icon: Tent, bg: "bg-[#ece8f9]" },
  { title: "Talleres", text: "Habilidades para comunicarse mejor y manejar el estrés.", icon: Presentation, bg: "bg-[#e0eff4]" },
  { title: "Primeros auxilios psicológicos", text: "Apoyo oportuno cuando el equipo vive un momento difícil.", icon: LifeBuoy, bg: "bg-[#fdeee4]" },
];

const promises = ["Plan a la medida", "En tu empresa", "Informe sin datos personales"];

/** Bloque de bienestar para empresas: foto real de un taller y las opciones que se pueden contratar. */
export function Business() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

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
        const st = { trigger: ".bz-grid", scroller, start: "top 80%" };
        gsap.from(".bz-media", { clipPath: "inset(0 100% 0 0 round 26px)", duration: 1.3, ease: "expo.out", scrollTrigger: st });
        gsap.from(".bz-tile", { opacity: 0, y: 30, duration: 0.8, stagger: 0.07, delay: 0.2, ease: "power3.out", scrollTrigger: st });
        // la foto se desplaza apenas mientras se baja
        gsap.fromTo(
          ".bz-img",
          { yPercent: -4, scale: 1.1 },
          { yPercent: 4, scale: 1.1, ease: "none", scrollTrigger: { trigger: ".bz-media", scroller, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} id="empresas" className="w-full px-[18px] py-24">
      <div className="mx-auto max-w-[1400px]">
        <header className="bz-head grid items-end gap-6 px-4 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
              <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
              Para empresas
            </span>
            <h2 className="mt-5 max-w-[760px] text-balance text-[clamp(32px,4.4vw,60px)] font-medium leading-[1.06] tracking-[-0.025em]">
              Cuidar a tu gente también es{" "}
              <span className="relative inline-block whitespace-nowrap px-[0.1em]">
                <Brush variant={0} id="bz-brush" className="pt-brush" />
                <span className="relative">cuidar</span>
              </span>{" "}
              tu empresa
            </h2>
          </div>
          <p className="max-w-[440px] text-[15.5px] leading-[1.7] text-ink/65 lg:pb-2">
            Bienestar emocional y programas de salud mental que apoyan la gestión del riesgo psicosocial en tu SG-SST.
          </p>
        </header>

        <div className="bz-grid mt-12 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
          <figure className="bz-media relative col-span-2 min-h-[340px] overflow-hidden rounded-[26px] md:min-h-[420px] lg:col-span-1 lg:row-span-2 lg:min-h-[560px]">
            <Photo
              src="/images/company-team-workshop.webp"
              alt="Facilitador de Nueve Lunas en un taller con trabajadores de una empresa"
              position="46% 50%"
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="bz-img absolute inset-0"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent" />
            <figcaption className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2 md:inset-x-5 md:bottom-5">
              {promises.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md"
                >
                  {p}
                </span>
              ))}
            </figcaption>
          </figure>

          {options.map(({ title, text, icon: Icon, bg }) => (
            // el contenedor lo anima GSAP; el movimiento al pasar el cursor va en la tarjeta de adentro
            <article key={title} className="bz-tile">
              <div
                className={`group flex h-full min-h-[190px] flex-col justify-between gap-8 rounded-[26px] p-5 transition-transform duration-300 hover:-translate-y-1 md:p-6 ${bg}`}
              >
                <span className="grid size-12 place-items-center rounded-full bg-white/80 text-[#0080a5] transition-colors duration-300 group-hover:bg-[#0080a5] group-hover:text-white">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="text-[17px] font-medium leading-[1.15] tracking-tight md:text-[20px]">{title}</h3>
                  <p className="mt-2 text-[13px] leading-snug text-ink/60 md:text-[13.5px]">{text}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* cierre: programas a la medida y botón */}
        <div className="bz-tile mt-3 flex flex-col items-start justify-between gap-6 rounded-[26px] border border-white bg-white/75 p-6 md:mt-4 md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5]">
              <Sparkles className="size-5" strokeWidth={1.5} />
            </span>
            <div>
              <h3 className="text-[20px] font-medium leading-tight tracking-tight">Programas a tu medida</h3>
              <p className="mt-1 text-[14px] leading-snug text-ink/60">Cuéntanos qué necesita tu equipo y armamos el plan contigo.</p>
            </div>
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
    </section>
  );
}
