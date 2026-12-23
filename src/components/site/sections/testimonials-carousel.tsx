"use client";

import { useRef, useState } from "react";
import { Building2, Star, User } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { FaceCrop, type faces } from "../face-crop";
import { Brush } from "../brush";
import { useScroller } from "../scroller-context";

type Audience = "personas" | "empresas";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  face: keyof typeof faces;
};

// Opiniones de ejemplo: reemplazar por las reales antes de publicar.
const testimonials: Record<Audience, Testimonial[]> = {
  personas: [
    {
      id: "laura",
      quote:
        "Llegué sin saber por dónde empezar. En la terapia individual encontré un espacio donde por fin pude hablar sin sentirme juzgada. Hoy duermo mejor y me siento más tranquila.",
      name: "Laura M.",
      face: "a",
    },
    {
      id: "carlos",
      quote:
        "Con mi esposa y mis hijos aprendimos a escucharnos de nuevo. Las sesiones familiares nos dieron herramientas concretas y el ambiente en casa cambió.",
      name: "Carlos R.",
      face: "b",
    },
    {
      id: "ana",
      quote:
        "El taller de parejas nos ayudó a reconstruir la confianza. Los grupos son pequeños y se siente un trato muy cercano y respetuoso.",
      name: "Ana y Julián",
      face: "c",
    },
    {
      id: "diego",
      quote:
        "Pude hacer todo el proceso desde casa por videollamada, con la misma calidad que en persona. Cuando quise, pasé al consultorio sin ningún problema.",
      name: "Diego T.",
      face: "e",
    },
  ],
  empresas: [
    {
      id: "sofia",
      quote:
        "Contratamos los talleres para nuestro equipo y se notó rápido: menos tensión, mejor comunicación y una forma más sana de resolver los problemas del trabajo.",
      name: "Sofía P.",
      face: "d",
    },
    {
      id: "andres",
      quote:
        "Las jornadas de bienestar se adaptaron a nuestros horarios y al tipo de trabajo que hacemos. El equipo las esperaba cada mes.",
      name: "Andrés G.",
      face: "b",
    },
    {
      id: "marcela",
      quote:
        "Nos acompañaron en un momento difícil para la empresa. La intervención fue respetuosa, clara y con seguimiento después de cada sesión.",
      name: "Marcela V.",
      face: "a",
    },
    {
      id: "felipe",
      quote:
        "El programa de salud mental para colaboradores nos ayudó a reducir el ausentismo. Los informes fueron muy útiles para tomar decisiones.",
      name: "Felipe O.",
      face: "e",
    },
  ],
};

const tabs: { id: Audience; label: string; icon: typeof User }[] = [
  { id: "personas", label: "Personas", icon: User },
  { id: "empresas", label: "Empresas", icon: Building2 },
];

/**
 * Dos filas con distinto orden y distinta velocidad, para que las tarjetas
 * nunca queden alineadas y se vean escalonadas. `seconds` es lo que tarda en
 * recorrerse una copia completa; `offset` es el punto de partida (0 a 1).
 */
function buildRows(items: Testimonial[]) {
  return [
    { items, seconds: 48, offset: 0 },
    { items: [...items.slice(2), ...items.slice(0, 2)], seconds: 64, offset: 0.3 },
  ];
}

export function TestimonialsCarousel() {
  const root = useRef<HTMLElement>(null);
  const loops = useRef<gsap.core.Tween[]>([]);
  const tapPaused = useRef(false);
  const { scroller } = useScroller();
  const [audience, setAudience] = useState<Audience>("personas");
  const rows = buildRows(testimonials[audience]);

  // entrada de la sección al hacer scroll
  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, scroller, start: "top 75%" } });
        tl.from(".tc-title", { clipPath: "inset(0 100% 0 0)", duration: 1.1, ease: "expo.out" }, 0)
          .from(".tc-switch", { opacity: 0, y: 12, duration: 0.8, ease: "power3.out" }, 0.5)
          .from(".tc-viewport", { opacity: 0, x: 120, duration: 1.2, ease: "expo.out" }, 0.4);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  // movimiento constante: cada pista tiene dos copias, así que al recorrer la
  // mitad vuelve al inicio sin que se note el salto. Se rehace al cambiar de pestaña.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".tc-rows", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
        loops.current = buildRows(testimonials[audience]).map((row, r) =>
          gsap
            .to(`.tc-track-${r}`, { xPercent: -50, duration: row.seconds, ease: "none", repeat: -1 })
            .progress(row.offset)
            .timeScale(tapPaused.current ? 0 : 1),
        );
        return () => {
          loops.current = [];
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [audience] },
  );

  const setSpeed = (scale: number) => {
    loops.current.forEach((loop) => gsap.to(loop, { timeScale: scale, duration: 0.5, ease: "power2.out", overwrite: true }));
  };

  return (
    <section ref={root} className="w-full px-[18px] pb-24 pt-8">
      <header className="mx-auto flex max-w-[1400px] flex-col items-center px-4 text-center">
        <span className="tc-lead inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
          <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
          Opiniones
        </span>
        <h2 className="tc-title mt-5 text-balance max-w-[900px] text-[clamp(30px,4.4vw,56px)] font-medium leading-[1.1] tracking-tight">
          Lo que dicen quienes han{" "}
          <span className="relative inline-block whitespace-nowrap px-[0.1em]">
            <Brush variant={2} id="tc-brush" className="pt-brush" />
            <span className="relative">vivido</span>
          </span>{" "}
          nuestros espacios
        </h2>
        {/* quitar esta nota cuando las opiniones sean reales y estén autorizadas */}
        <p className="tc-lead mt-4 text-[13px] text-ink/55">Opiniones de ejemplo, mientras reunimos las de nuestros usuarios.</p>

        {/* switch Personas / Empresas */}
        <div
          role="tablist"
          aria-label="Tipo de opiniones"
          className="tc-switch relative mt-8 grid grid-cols-2 rounded-[18px] border border-ink/[0.08] bg-white p-1.5"
        >
          <span
            aria-hidden
            className={`absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-[13px] bg-ink transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${
              audience === "empresas" ? "translate-x-full" : ""
            }`}
          />
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = audience === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAudience(id)}
                className={`relative z-10 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[13px] px-5 py-2.5 text-[14px] font-medium transition-colors duration-300 sm:px-7 ${
                  active ? "text-white" : "text-ink/55 hover:text-ink"
                }`}
              >
                <Icon className="size-4" strokeWidth={1.8} />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <div
        role="region"
        aria-label={audience === "personas" ? "Opiniones de personas" : "Opiniones de empresas"}
        // ratón: se detiene al pasar el cursor; táctil: un toque detiene y otro reanuda
        onPointerEnter={(e) => e.pointerType === "mouse" && setSpeed(0)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setSpeed(1)}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") return;
          tapPaused.current = !tapPaused.current;
          setSpeed(tapPaused.current ? 0 : 1);
        }}
        className="tc-viewport mx-auto mt-12 max-w-[1400px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] motion-reduce:overflow-x-auto"
      >
        <div key={audience} className="tc-rows flex flex-col gap-5">
          {rows.map((row, r) => (
            <div key={r} className={`tc-track-${r} flex w-max`}>
              {[0, 1].map((copy) => (
                // la segunda fila repite las mismas opiniones: solo la primera copia de la primera fila se lee en voz alta
                <ul key={copy} aria-hidden={copy === 1 || r === 1} className="flex gap-5 pr-5">
                  {row.items.map((t) => (
                    <li
                      key={t.id}
                      className="flex w-[300px] shrink-0 flex-col justify-between gap-6 rounded-[26px] border border-ink/[0.08] bg-white p-6 sm:w-[380px] sm:p-7"
                    >
                      <p className="text-[15px] leading-[1.65] tracking-[-0.005em] text-ink/80">&ldquo;{t.quote}&rdquo;</p>

                      <div className="flex items-center gap-3 border-t border-ink/[0.07] pt-5">
                        <span className="rounded-full ring-1 ring-ink/[0.08] ring-offset-2">
                          <FaceCrop face={t.face} size={40} />
                        </span>
                        <div>
                          <p className="text-[14.5px] font-semibold leading-tight tracking-tight">{t.name}</p>
                          <div className="mt-1 flex gap-0.5" role="img" aria-label="5 de 5 estrellas">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className="size-3 fill-[#f5b82e] text-[#f5b82e]" strokeWidth={0} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
