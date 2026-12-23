"use client";

import { useRef } from "react";
import {
  ArrowRight,
  Baby,
  Briefcase,
  CircleHelp,
  ClipboardPlus,
  FileText,
  HandHeart,
  LayoutGrid,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

const WHATSAPP = "https://wa.me/573013191254";

const cards = [
  {
    title: "Para ti",
    src: "/images/outreach-route-guidance.webp",
    pos: "50% 18%",
    alt: "Una funcionaria de Marsella le explica a una mujer mayor una hoja con la ruta de atención a víctimas de violencia",
    cta: "Agendar cita",
    bullets: [
      { icon: Lock, text: "Escucha confidencial" },
      { icon: FileText, text: "Profesionales en psicología" },
      { icon: HandHeart, text: "Seguimiento de tu proceso" },
    ],
  },
  {
    title: "Para tu maternidad",
    src: "/images/maternity-course-faces.webp",
    pos: "50% 40%",
    alt: "Dos mujeres embarazadas ríen durante un encuentro de Nueve Lunas; una lleva una flor blanca en el pelo",
    cta: "Quiero el curso",
    bullets: [
      { icon: Users, text: "Para ti y tu pareja" },
      { icon: CircleHelp, text: "Resuelve dudas" },
      { icon: Baby, text: "Conecta con tu bebé" },
    ],
  },
  {
    title: "Para tu empresa",
    src: "/images/company-team-workshop.webp",
    pos: "50% 16%",
    alt: "Un facilitador dirige un taller con trabajadores de una empresa sentados alrededor de una mesa",
    cta: "Pedir propuesta",
    bullets: [
      { icon: LayoutGrid, text: "Plan a la medida" },
      { icon: Briefcase, text: "En tu empresa" },
      { icon: ShieldCheck, text: "Informe sin datos personales" },
    ],
  },
];

export function Enhance() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      // con las tarjetas lado a lado
      mm.add("(min-width: 768px)", () => {
        const st = { trigger: root.current, scroller, start: "top 85%", end: "top 5%", scrub: 0.8 };
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: st });
        // el título sube y el icono crece; primero llega la tarjeta central y de ella salen las laterales
        tl.from(".en-title", { y: 80, opacity: 0.3, duration: 1 }, 0)
          .from(".en-icon", { scale: 0, duration: 0.6 }, 0.2)
          .from(".en-mid", { y: 160, scale: 0.7, opacity: 0, duration: 0.6 }, 0.1)
          .from(".en-side-l", { xPercent: 106, scale: 0.9, duration: 0.5 }, 0.55)
          .from(".en-side-r", { xPercent: -106, scale: 0.9, duration: 0.5 }, 0.55)
          .from(".en-side-l, .en-side-r", { opacity: 0, duration: 0.2 }, 0.55);
      });
      // en celular van una debajo de otra: cada una sube y crece a medida que aparece
      mm.add("(max-width: 767px)", () => {
        const enter = (trigger: Element) => ({ trigger, scroller, start: "top 100%", end: "top 62%", scrub: 0.6 });
        const title = root.current!.querySelector(".en-title")!;
        gsap.from(".en-icon", { scale: 0, ease: "none", scrollTrigger: { ...enter(title), start: "top 88%" } });
        gsap.utils.toArray<HTMLElement>(".en-side-l, .en-mid, .en-side-r").forEach((card) => {
          gsap.from(card, { y: 90, scale: 0.88, opacity: 0, ease: "none", scrollTrigger: enter(card) });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-[34px] pb-36 pt-6">
      <h2 className="en-title mx-auto flex flex-wrap items-center justify-center gap-x-5 text-center text-[clamp(34px,4.6vw,60px)] font-normal leading-tight tracking-tight">
        <WordReveal text="Mejora" start="top 90%" end="top 60%" />
        <span className="en-icon grid size-[1.15em] place-items-center rounded-full bg-sage">
          <TrendingUp className="size-[45%]" strokeWidth={1.5} />
        </span>
        <WordReveal text="tu bienestar emocional" start="top 85%" end="top 45%" />
      </h2>

      <div className="mx-auto mt-12 grid max-w-[1010px] gap-6 md:grid-cols-3">
        {cards.map((c, i) => (
          <article
            key={c.title}
            className={`${i === 0 ? "en-side-l" : i === 1 ? "en-mid relative z-10" : "en-side-r"} rounded-[22px] bg-panel p-4`}
          >
            <div className="relative h-[146px] overflow-hidden rounded-2xl">
              <Photo src={c.src} position={c.pos} alt={c.alt ?? c.title} className="absolute inset-0" />
            </div>
            <div className="mt-5 flex items-center justify-between px-1">
              <h3 className="text-[22px] font-normal tracking-tight">{c.title}</h3>
              <span className="grid size-9 place-items-center rounded-full bg-white">
                <ClipboardPlus className="size-4" strokeWidth={1.4} />
              </span>
            </div>
            <ul className="mt-4 space-y-3 px-1 pb-2 text-[13px] text-[#8e928c]">
              {c.bullets.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0 text-ink/70" strokeWidth={1.3} />
                  {text}
                </li>
              ))}
            </ul>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#3b3d39] px-6 py-3 text-[13px] text-white transition-transform hover:scale-[1.04]"
            >
              {c.cta}
              <ArrowRight className="size-3.5" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
