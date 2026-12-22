"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Moon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Brush, type BrushVariant } from "../brush";
import { Photo } from "../photo";

/** Título en dos líneas; la palabra clave lleva el mismo pincelazo del inicio. */
const titleLines: { t: string; brush?: BrushVariant }[][] = [
  [{ t: "Personas" }, { t: "que" }, { t: "cuidan", brush: 2 }],
  [{ t: "de" }, { t: "personas" }],
];

/**
 * Anillo de 9 lunas como el del logo: mismo tamaño, y cada una muestra un poco más de círculo,
 * de un hilo de luz a la luna llena. Va muy suave detrás del texto y gira lento.
 */
const RING = Array.from({ length: 9 }, (_, i) => {
  const a = ((-90 + i * 40) * Math.PI) / 180;
  const t = i / 8;
  return { cx: 100 + 70 * Math.cos(a), cy: 100 + 70 * Math.sin(a), offset: (0.1 + 0.9 * t) * 2 * 17 };
});

function MoonRing({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={`${className} opacity-[0.16] motion-safe:animate-[spin_90s_linear_infinite]`}>
      <defs>
        {RING.map((m, i) => (
          <mask key={i} id={`ah-moon-${i}`} maskUnits="userSpaceOnUse" x={0} y={0} width={200} height={200}>
            <rect width={200} height={200} fill="white" />
            {i < 8 && <circle cx={m.cx + m.offset} cy={m.cy} r={17} fill="black" />}
          </mask>
        ))}
      </defs>
      {RING.map((m, i) => (
        <g key={i}>
          <circle cx={m.cx} cy={m.cy} r={17} fill="#fbd5bd" />
          <circle cx={m.cx} cy={m.cy} r={17} fill="#0080a5" mask={`url(#ah-moon-${i})`} />
        </g>
      ))}
    </svg>
  );
}

const sealText = "Personas que cuidan · Nueve Lunas · ";

/** Fotos del carrusel (material de la fundación, salvo las manos, que es de Unsplash). */
const slides = [
  { src: "/images/cta-team-group.webp", alt: "Equipo de Nueve Lunas sentado en unas escaleras al aire libre", position: "50% 40%" },
  { src: "/images/stacking-hands.webp", alt: "Manos del equipo de Nueve Lunas unidas en el centro", position: "38% 50%" },
  { src: "/images/company-team-workshop.webp", alt: "Taller de Nueve Lunas con trabajadores de una empresa", position: "50% 50%" },
  { src: "/images/workshop-blindfold-listening.webp", alt: "Participantes con los ojos vendados durante un ejercicio de escucha", position: "50% 40%" },
  { src: "/images/outreach-route-guidance.webp", alt: "Profesional de Nueve Lunas orientando a una señora durante una jornada en la calle", position: "50% 35%" },
];

/** Segundos que se queda cada foto (también es lo que tarda en llenarse la línea activa). */
const SLIDE_SECONDS = 5;

/**
 * Carrusel de fotos con fundido y zoom lento. Avanza solo, se pausa al pasar el mouse, se puede deslizar
 * con el dedo, y la paginación son líneas verticales abajo a la derecha (como la de Swiper): la activa es
 * más alta y se va llenando mientras dura su foto. Con "reducir movimiento" no avanza solo.
 */
function AboutCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  // la línea activa se llena en SLIDE_SECONDS y al terminar pasa a la siguiente foto
  useEffect(() => {
    if (!fill.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tween.current = gsap.fromTo(
      fill.current,
      { scaleY: 0 },
      { scaleY: 1, duration: SLIDE_SECONDS, ease: "none", onComplete: () => setIndex((i) => (i + 1) % slides.length) },
    );
    return () => {
      tween.current?.kill();
      tween.current = null;
    };
  }, [index]);

  // al pasar el mouse se pausa
  useEffect(() => {
    tween.current?.paused(paused);
  }, [paused, index]);

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
      aria-roledescription="carrusel"
    >
      <div className="ah-img absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.src}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            <Photo
              src={s.src}
              alt={s.alt}
              sizes="(min-width: 768px) 45vw, 100vw"
              priority={i === 0}
              position={s.position}
              className={`absolute inset-0 transition-transform ease-out ${i === index ? "scale-[1.06] duration-[6000ms]" : "scale-100 duration-1000"}`}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/35 to-transparent" />

      {/* paginación: líneas verticales abajo a la derecha */}
      <div className="absolute bottom-6 right-6 flex items-end gap-2 md:bottom-8 md:right-8" role="tablist" aria-label="Fotos">
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Foto ${i + 1} de ${slides.length}`}
              onClick={() => go(i)}
              className="group/dot grid h-10 w-3 cursor-pointer place-items-end justify-center"
            >
              <span
                className={`relative block w-[3px] overflow-hidden rounded-full bg-white/45 shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-[height,background-color] duration-500 group-hover/dot:bg-white/70 ${
                  active ? "h-10" : "h-5"
                }`}
              >
                {active && <span ref={fill} className="absolute inset-0 origin-bottom rounded-full bg-white" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.2, defaults: { ease: "power3.out" } });
        tl.from(".ah-panel", { opacity: 0, y: 24, duration: 0.9 }, 0)
          .from(".ah-media", { clipPath: "inset(0 0 0 100% round 22px)", duration: 1.3, ease: "expo.out" }, 0.1)
          .from(".ah-img", { scale: 1.2, duration: 1.8, ease: "power2.out" }, 0.1)
          .from(".ah-eyebrow", { opacity: 0, y: 10, duration: 0.6 }, 0.3)
          .from(".ah-word", { yPercent: 110, duration: 1, stagger: 0.07, ease: "power4.out" }, 0.4)
          .from(".ah-brush", { clipPath: "inset(0 100% 0 0)", duration: 0.7, ease: "power2.inOut" }, 0.9)
          .from(".ah-in", { opacity: 0, y: 18, duration: 0.8, stagger: 0.1 }, 0.75)
          .from(".ah-ring", { opacity: 0, scale: 0.8, rotate: -40, duration: 1.6, ease: "power2.out" }, 0.2)
          .from(".ah-seal", { scale: 0, rotate: -90, duration: 1, ease: "back.out(1.6)" }, 1.1);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-2 pb-2 pt-[88px] lg:px-3 lg:pb-3 lg:pt-[92px]">
      <div className="grid gap-2 md:min-h-[min(640px,calc(var(--frame-h)-104px))] md:grid-cols-[1.08fr_0.92fr] lg:gap-3">
        {/* panel de texto: degradado claro del azul del logo, como el encabezado de Contacto */}
        <div className="ah-panel relative flex flex-col justify-between gap-12 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#e0eff4] via-[#eaf4f7] to-[#f4f9fa] px-6 pb-6 pt-8 md:px-10 md:pb-8 md:pt-10 xl:px-14">
          <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-[320px] rounded-full bg-[#fbd5bd]/45 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-[300px] rounded-full bg-[#0080a5]/10 blur-3xl" />
          <MoonRing className="ah-ring pointer-events-none absolute -right-24 -top-24 size-[280px] md:-right-28 md:-top-28 md:size-[360px]" />

          {/* arriba: etiqueta y subtítulo de la fundación */}
          <div className="ah-eyebrow relative flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/70 py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5] shadow-[0_8px_24px_-16px_rgba(0,80,110,0.5)]">
              <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
              Conócenos
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink/40">Salud mental y física</span>
          </div>

          {/* abajo: título, texto y botones */}
          <div className="relative">
            <h1 className="text-[clamp(36px,3.9vw,58px)] font-semibold leading-[1.04] tracking-[-0.03em]">
              {titleLines.map((line, row) => (
                <span key={row} className="block md:whitespace-nowrap">
                  {line.map(({ t, brush }, i) => (
                    <span key={i} className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                      {brush !== undefined ? (
                        <span className="ah-word relative inline-block px-[0.12em]">
                          <Brush variant={brush} id={`ah-brush-${row}-${i}`} className="ah-brush" />
                          <span className="relative">{t}</span>
                        </span>
                      ) : (
                        <span className="ah-word inline-block">{t}</span>
                      )}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p className="ah-in mt-5 max-w-[440px] text-[15.5px] leading-relaxed text-ink/65">
              Somos una IPS de Pereira dedicada al cuidado psicológico, la preparación para la maternidad y la salud mental en
              empresas y comunidades.
            </p>

            <div className="ah-in mt-7 flex flex-wrap items-center gap-2.5">
              <a
                href="https://wa.me/573013191254"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0080a5] pl-5 pr-1.5 text-[13px] font-medium text-white shadow-[0_12px_28px_-12px_rgba(0,128,165,0.8)] transition-[scale] hover:scale-[1.03]"
              >
                Agendar mi cita
                <span className="grid size-8 place-items-center rounded-full bg-white text-[#0080a5] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="size-3.5" />
                </span>
              </a>
              <a
                href="#equipo"
                className="inline-flex h-11 items-center rounded-full border border-white bg-white/70 px-5 text-[13px] font-medium text-ink transition-colors hover:bg-white"
              >
                Conocer el equipo
              </a>
            </div>
          </div>
        </div>

        {/* carrusel de fotos en su propia tarjeta redondeada, con el sello giratorio encima */}
        <div className="ah-media relative min-h-[360px] overflow-hidden rounded-[22px]">
          <AboutCarousel />

          <div className="ah-seal absolute bottom-5 left-5 size-[124px] rounded-full border border-white/50 bg-white/85 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] backdrop-blur-md md:bottom-7 md:left-7 md:size-[136px]">
            <svg viewBox="0 0 120 120" aria-hidden className="absolute inset-0 size-full motion-safe:animate-[spin_24s_linear_infinite]">
              <defs>
                <path id="ah-seal-circle" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
              </defs>
              <text className="fill-[#0080a5] text-[9.5px] font-semibold uppercase">
                <textPath href="#ah-seal-circle" textLength="280" lengthAdjust="spacing">
                  {sealText}
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Moon className="size-4 text-[#0080a5]" strokeWidth={1.6} />
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ink/50">desde</span>
              <span className="text-[19px] font-semibold leading-none tracking-tight">2012</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
