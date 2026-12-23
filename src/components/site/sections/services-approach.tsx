"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ear, GraduationCap, HeartHandshake, Quote, ShieldCheck, Sparkles, Users, Video } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Brush } from "../brush";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

const principles = [
  {
    icon: Ear,
    title: "Escucha sin juicios",
    text: "Cada proceso empieza por entender tu historia, tu contexto y lo que necesitas, a tu ritmo.",
  },
  {
    icon: ShieldCheck,
    title: "Respaldo profesional",
    text: "Psicólogas y psicólogos con especialización clínica que trabajan con enfoques basados en la evidencia científica.",
  },
  {
    icon: HeartHandshake,
    title: "Trato humano y confidencial",
    text: "Lo que compartes queda protegido por el secreto profesional. Aquí te sientes escuchado, valorado y acompañado.",
  },
];

/** Enfoques y poblaciones que aparecen en las biografías del equipo. */
const approaches = [
  "Terapia cognitivo-conductual",
  "Terapia sistémica",
  "Enfoque humanista",
  "Terapias de tercera generación",
  "EMDR",
  "Neuropsicología clínica",
  "Intervención en crisis",
];

const audiences = ["Niños y niñas", "Adolescentes", "Adultos", "Parejas", "Familias", "Gestantes", "Empresas"];

const highlights = [
  { icon: Video, text: "Atención presencial en Pereira o virtual desde donde estés" },
  { icon: Users, text: "Niños, adolescentes, adultos, parejas, familias y empresas" },
  { icon: GraduationCap, text: "Psicólogas y psicólogos con especialización clínica" },
];

/** Algunas fotos del equipo para el acceso a "Conoce a nuestro equipo". */
const teamFaces = ["/images/team/luz-elena.webp", "/images/team/ricardo.webp", "/images/team/pilar.webp", "/images/team/manuela.webp"];

const slides = [
  { src: "/images/therapy-talk.webp", alt: "Profesional de Nueve Lunas conversando con una persona en consulta", position: "50% 40%" },
  { src: "/images/therapist-office.webp", alt: "Psicóloga escuchando a una persona en su consultorio", position: "50% 40%" },
  { src: "/images/group-couch.webp", alt: "Encuentro grupal en la sala de Nueve Lunas", position: "50% 45%" },
  { src: "/images/counseling.webp", alt: "Sesión de orientación con una profesional", position: "50% 40%" },
];

const SLIDE_MS = 5000;

/** Fotos que se alternan con fundido; se pausan con el mouse encima y se pueden deslizar con el dedo. */
function ApproachCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, paused]);

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + slides.length) % slides.length);

  return (
    <div
      className="sa-img absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {slides.map((s, i) => (
        <div
          key={s.src}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
        >
          <Photo
            src={s.src}
            alt={s.alt}
            sizes="(min-width: 1024px) 50vw, 100vw"
            position={s.position}
            className={`absolute inset-0 transition-transform duration-[6000ms] ease-out ${i === index ? "scale-[1.06]" : "scale-100"}`}
          />
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />

      {/* puntos de paginación */}
      <div
        role="tablist"
        aria-label="Fotos"
        className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-2.5 py-2 backdrop-blur-md md:bottom-6 md:right-6"
      >
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Foto ${i + 1} de ${slides.length}`}
            onClick={() => setIndex(i)}
            className="grid h-3 cursor-pointer place-items-center"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-500 ${i === index ? "w-5 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ServicesApproach() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".sa-intro > *", {
          opacity: 0,
          y: 24,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, scroller, start: "top 75%" },
        });
        gsap.from(".sa-brush", {
          clipPath: "inset(0 100% 0 0)",
          duration: 1,
          delay: 0.5,
          ease: "power2.inOut",
          scrollTrigger: { trigger: root.current, scroller, start: "top 75%" },
        });
        gsap.from(".sa-img", {
          scale: 1.12,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: ".sa-img", scroller, start: "top 85%" },
        });
        gsap.utils.toArray<HTMLElement>(".sa-block").forEach((block) => {
          gsap.from(block.querySelectorAll(".sa-in"), {
            opacity: 0,
            y: 28,
            duration: 0.85,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: block, scroller, start: "top 82%" },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="w-full px-[18px] py-24">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* columna fija al hacer scroll en escritorio */}
        <div className="sa-intro lg:sticky lg:top-24 lg:self-start [@media(max-height:860px)]:static">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Cómo te acompañamos
          </span>
          <h2 className="mt-5 text-[clamp(30px,3.6vw,50px)] font-medium leading-[1.05] tracking-[-0.025em]">
            Un acompañamiento pensado para{" "}
            <span className="relative inline-block whitespace-nowrap px-[0.12em]">
              <Brush variant={0} id="sa-brush" className="sa-brush" />
              <span className="relative">cada persona</span>
            </span>
          </h2>
          {/* entrada destacada y texto de apoyo más tenue */}
          <p className="mt-5 max-w-[500px] text-[clamp(17px,1.4vw,19px)] leading-[1.55] tracking-[-0.01em] text-ink/85">
            Desde 2013 acompañamos procesos de salud mental en Pereira. No trabajamos con fórmulas: escuchamos, entendemos tu
            momento y construimos contigo el camino.
          </p>
          <p className="mt-3 max-w-[480px] text-[14.5px] leading-[1.7] text-ink/55">
            Nuestro equipo reúne profesionales con distintas especialidades, para que cada persona encuentre el enfoque y el
            profesional que mejor se ajustan a lo que vive.
          </p>

          {/* lo esencial en tres líneas */}
          <ul className="mt-6 max-w-[480px] divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 py-2.5 text-[14px] text-ink/75">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5]">
                  <Icon className="size-3.5" strokeWidth={2} />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a
              href="https://wa.me/573013191254"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0080a5] pl-5 pr-1.5 text-[13px] font-medium text-white transition-[scale] hover:scale-[1.03]"
            >
              Agenda tu primera cita
              <span className="grid size-8 place-items-center rounded-full bg-white text-[#0080a5] transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </a>

            {/* acceso al equipo con fotos reales */}
            <Link href="/about#equipo" className="group inline-flex items-center gap-3">
              <span className="flex -space-x-2.5">
                {teamFaces.map((src) => (
                  <span key={src} className="relative size-9 overflow-hidden rounded-full ring-2 ring-[#fdfefb]">
                    <Image src={src} alt="" fill sizes="36px" className="origin-[50%_30%] scale-[1.9] object-cover object-[50%_25%]" />
                  </span>
                ))}
              </span>
              <span className="text-[13px] font-medium leading-tight text-ink/80 underline decoration-ink/20 underline-offset-4 transition-colors group-hover:decoration-[#0080a5]">
                Conoce a nuestro equipo
              </span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:gap-4">
          {/* carrusel de fotos con una frase en vidrio y puntos de paginación abajo a la derecha */}
          <figure className="sa-block relative h-[320px] overflow-hidden rounded-[26px] md:h-[380px]">
            <ApproachCarousel />
            <figcaption className="sa-in pointer-events-none absolute inset-x-4 bottom-14 flex max-w-[400px] items-start gap-3 rounded-[20px] border border-white/45 bg-white/15 p-4 text-white backdrop-blur-md md:bottom-6 md:left-6 md:right-auto md:p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#0080a5]">
                <Quote className="size-4" strokeWidth={1.8} />
              </span>
              <span>
                <span className="block text-[16px] font-medium leading-snug tracking-tight md:text-[17px]">
                  Antes de proponer un camino, escuchamos tu historia.
                </span>
                <span className="mt-1.5 block text-[12px] text-white/75">Nuestra forma de trabajar</span>
              </span>
            </figcaption>
          </figure>

          {/* principios: una sola tarjeta dividida en tres */}
          <ul className="sa-block grid divide-y divide-ink/[0.08] rounded-[26px] border border-ink/[0.08] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {principles.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="sa-in group relative p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5] transition-colors duration-300 group-hover:bg-[#0080a5] group-hover:text-white">
                    <Icon className="size-[18px]" strokeWidth={1.7} />
                  </span>
                  <span className="text-[12px] font-medium tabular-nums text-ink/25">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-5 text-[16px] font-semibold leading-tight tracking-tight">{title}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">{text}</p>
              </li>
            ))}
          </ul>

          {/* enfoques y poblaciones en un panel suave */}
          <div className="sa-block grid gap-8 rounded-[26px] bg-[#f1f7f9] p-6 md:grid-cols-2 md:gap-10 md:p-8">
            <div>
              <h3 className="sa-in flex items-center gap-2 text-[14px] font-semibold tracking-tight">
                <Sparkles className="size-4 text-[#0080a5]" strokeWidth={1.8} />
                Enfoques terapéuticos
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {approaches.map((a) => (
                  <li key={a} className="sa-in rounded-full border border-white bg-white px-3.5 py-1.5 text-[13px] text-ink/75">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="sa-in flex items-center gap-2 text-[14px] font-semibold tracking-tight">
                <Users className="size-4 text-[#0080a5]" strokeWidth={1.8} />
                A quiénes acompañamos
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {audiences.map((a) => (
                  <li key={a} className="sa-in rounded-full border border-[#0080a5]/15 px-3.5 py-1.5 text-[13px] font-medium text-[#0080a5]">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
