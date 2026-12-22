"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Briefcase,
  Check,
  CircleAlert,
  Clock,
  HeartHandshake,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

type Service = {
  id: string;
  title: string;
  text: string;
  points: string[];
  /** texto del botón */
  cta: string;
  meta: { icon: LucideIcon; label: string }[];
  icon: LucideIcon;
  /** foto de la tarjeta (con su encuadre) */
  photo: { src: string; alt: string; position?: string };
  bg: string;
  chip: string;
};

const services: Service[] = [
  {
    id: "individual",
    title: "Psicología individual",
    text: "Un espacio privado para entender lo que sientes y recuperar la calma.",
    points: ["Ansiedad y estrés", "Duelo y cambios", "Autoestima"],
    cta: "Agendar mi cita",
    meta: [
      { icon: Clock, label: "Sesiones de 50 min" },
      { icon: User, label: "Adultos y jóvenes" },
    ],
    icon: User,
    photo: { src: "/images/therapy-session.webp", alt: "Sesión de terapia individual", position: "50% 40%" },
    bg: "bg-sage",
    chip: "bg-white/70",
  },
  {
    id: "prenatal",
    title: "Curso psicoprofiláctico",
    text: "Llega al parto informada, acompañada y tranquila.",
    points: ["Gestación y parto", "Cuidado del bebé", "Participación de la pareja"],
    cta: "Reservar mi cupo",
    meta: [{ icon: Users, label: "Para ti y tu pareja" }],
    icon: Baby,
    photo: { src: "/images/maternity-course-faces.webp", alt: "Dos mujeres embarazadas ríen durante un encuentro de Nueve Lunas", position: "50% 40%" },
    bg: "bg-butter",
    chip: "bg-white/70",
  },
  {
    id: "family",
    title: "Pareja y familia",
    text: "Para volver a entenderse cuando hablar termina en discusión.",
    points: ["Comunicación", "Acuerdos", "Crianza y límites"],
    cta: "Agendar sesión",
    meta: [
      { icon: Clock, label: "Sesiones de 60 min" },
      { icon: Users, label: "Parejas y familias" },
    ],
    icon: HeartHandshake,
    photo: { src: "/images/person-denim.webp", alt: "Dos personas tomadas de las manos durante un encuentro", position: "40% 50%" },
    bg: "bg-periwinkle",
    chip: "bg-white/70",
  },
  {
    id: "business",
    title: "Empresas",
    text: "Bienestar emocional y programas de salud mental que apoyan la gestión del riesgo psicosocial en tu SG-SST.",
    points: ["Atención 1 a 1", "Programas y estrategias de salud mental", "Desarrollo de habilidades"],
    cta: "Pedir propuesta",
    meta: [
      { icon: Clock, label: "Duración a convenir" },
      { icon: Briefcase, label: "En tu empresa o en línea" },
    ],
    icon: Briefcase,
    photo: { src: "/images/company-team-workshop.webp", alt: "Taller con el equipo de una empresa", position: "50% 45%" },
    bg: "bg-mint",
    chip: "bg-white/70",
  },
];

const modalities = {
  text: "Atención presencial en Pereira y virtual.",
};

/** Dónde va la foto de cada tarjeta: "top" (arriba, con ícono encima) o "bottom" (abajo, con el botón encima). */
const CARD_PHOTO: "top" | "bottom" = "bottom";

export function ServicesList() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".sv-head > *", { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.3 });

        gsap.utils.toArray<HTMLElement>(".sv-card").forEach((card) => {
          const st = { trigger: card, scroller, start: "top 85%" };
          gsap.from(card, { opacity: 0, y: 70, duration: 1, ease: "power3.out", scrollTrigger: st });
          gsap.from(card.querySelectorAll(".sv-in"), {
            opacity: 0,
            y: 18,
            duration: 0.7,
            stagger: 0.09,
            delay: 0.25,
            ease: "power3.out",
            scrollTrigger: st,
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-[18px] pb-24 pt-[130px]">
      <header className="sv-head mx-auto flex max-w-[900px] flex-col items-center px-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
          <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
          Nuestros servicios
        </span>
        <h1 className="mt-6 text-[clamp(36px,5.6vw,76px)] font-medium leading-[1.04] tracking-tight">
          <WordReveal text="Un acompañamiento para cada momento de tu vida" start="top 90%" end="top 55%" />
        </h1>
        <p className="mt-6 max-w-[520px] text-[15px] leading-snug text-[#6f736d]">
          Elige por dónde empezar. Si no lo tienes claro, te orientamos por WhatsApp.
        </p>
      </header>

      <div className="mx-auto mt-14 grid max-w-[1400px] gap-5 md:grid-cols-2 xl:grid-cols-4">
        {services.map((s, i) => {
          const Icon = s.icon;
          const number = `${String(i + 1).padStart(2, "0")} / ${String(services.length).padStart(2, "0")}`;
          return (
            <article
              key={s.id}
              id={s.id}
              className={`sv-card group flex flex-col overflow-hidden rounded-[22px] ${s.bg}`}
            >
              {/* versión "arriba": foto dentro de la tarjeta con ícono y número encima */}
              {CARD_PHOTO === "top" && (
                <div className="relative mx-2 mt-2 h-[170px] overflow-hidden rounded-[16px]">
                  <Photo
                    src={s.photo.src}
                    alt={s.photo.alt}
                    position={s.photo.position}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                    className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-full border border-white/45 bg-white/20 text-white backdrop-blur-md">
                      <Icon className="size-[18px]" strokeWidth={1.5} />
                    </span>
                    <span className="rounded-full border border-white/45 bg-white/20 px-2.5 py-1 text-[12px] tabular-nums text-white backdrop-blur-md">
                      {number}
                    </span>
                  </div>
                </div>
              )}

              <div className={`flex flex-1 flex-col justify-between gap-8 p-6 ${CARD_PHOTO === "top" ? "pt-5" : "pb-5"}`}>
                <div>
                  {CARD_PHOTO === "bottom" && (
                    <div className="sv-in mb-6 flex items-center justify-between">
                      <span className={`grid size-[52px] place-items-center rounded-full ${s.chip}`}>
                        <Icon className="size-5" strokeWidth={1.3} />
                      </span>
                      <span className="text-[13px] tabular-nums text-ink/50">{number}</span>
                    </div>
                  )}
                  <h2 className="sv-in text-[clamp(22px,2vw,28px)] font-medium leading-[1.1] tracking-tight">
                    {s.title}
                  </h2>
                  <p className="sv-in mt-3 text-[14px] leading-snug">{s.text}</p>
                  <ul className="mt-5 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="sv-in flex items-start gap-3 text-[13px] leading-snug">
                        <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-white/70">
                          <Check className="size-3.5" strokeWidth={2} />
                        </span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <ul className={`sv-in flex gap-2 ${CARD_PHOTO === "bottom" ? "flex-wrap" : "flex-col items-start"}`}>
                    {s.meta.map(({ icon: M, label }) => (
                      <li key={label} className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[12px]">
                        <M className="size-3.5" strokeWidth={1.5} />
                        {label}
                      </li>
                    ))}
                  </ul>
                  {CARD_PHOTO === "top" && (
                    <div className="sv-in mt-5">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[13px] text-white transition-transform hover:scale-105"
                      >
                        {s.cta}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* versión "abajo": la tarjeta cierra con la foto y el botón de vidrio encima */}
              {CARD_PHOTO === "bottom" && (
                <div className="relative mx-2 mb-2 h-[190px] overflow-hidden rounded-[16px]">
                  <Photo
                    src={s.photo.src}
                    alt={s.photo.alt}
                    position={s.photo.position}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                    className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
                  <Link
                    href="/contact"
                    className="group/btn absolute bottom-3 left-3 inline-flex h-11 items-center gap-2.5 rounded-full border border-white/45 bg-white/15 pl-4 pr-1.5 text-[13px] font-medium text-white backdrop-blur-md transition-[scale,background-color] hover:scale-[1.03] hover:bg-white/25"
                  >
                    {s.cta}
                    <span className="grid size-8 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover/btn:translate-x-0.5">
                      <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="sv-card mx-auto mt-8 flex max-w-[1400px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 text-center text-[15px] font-medium text-ink">
        <CircleAlert className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />
        <span>{modalities.text}</span>
      </p>
    </section>
  );
}
