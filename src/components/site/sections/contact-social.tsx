"use client";

import { useRef } from "react";
import { ArrowUpRight, Camera, Clapperboard, Handshake, MessageSquare, type LucideIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

type Channel = { name: string; handle: string; text: string; icon: LucideIcon; bg: string; href: string };

const channels: Channel[] = [
  {
    name: "Instagram",
    handle: "@nuevelunas.mx",
    text: "Microaprendizajes de bienestar y pequeños recordatorios para el día a día.",
    icon: Camera,
    bg: "bg-butter",
    href: "#",
  },
  {
    name: "Facebook",
    handle: "Fundación Nueve Lunas",
    text: "Comunidad, eventos abiertos y transmisiones en vivo de nuestros talleres.",
    icon: MessageSquare,
    bg: "bg-periwinkle",
    href: "#",
  },
  {
    name: "YouTube",
    handle: "Nueve Lunas",
    text: "Charlas con especialistas, meditaciones guiadas y testimonios en video.",
    icon: Clapperboard,
    bg: "bg-mint",
    href: "#",
  },
  {
    name: "LinkedIn",
    handle: "Fundación Nueve Lunas",
    text: "Alianzas, programas corporativos y oportunidades de voluntariado.",
    icon: Handshake,
    bg: "bg-sage",
    href: "#",
  },
];

export function ContactSocial() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 78%" };
        gsap.from(".cs-head > *", { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: st });
        gsap.from(".cs-card", { opacity: 0, y: 40, duration: 0.9, stagger: 0.1, delay: 0.15, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-[18px] pb-24">
      <div className="mx-auto max-w-[1180px]">
        <header className="cs-head mx-auto flex max-w-[640px] flex-col items-center px-4 text-center">
          <span className="rounded-full bg-mint px-4 py-1.5 text-[12px]">Redes sociales</span>
          <h2 className="mt-5 text-[clamp(28px,3.6vw,48px)] font-medium leading-[1.08] tracking-tight">
            <WordReveal text="Síguenos donde prefieras" start="top 85%" end="top 50%" />
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-snug text-[#6f736d]">
            Contenido breve sobre salud mental y física, y lo que pasa dentro de la fundación.
          </p>
        </header>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map(({ name, handle, text, icon: Icon, bg, href }) => (
            <a
              key={name}
              href={href}
              className={`cs-card flex flex-col justify-between gap-7 rounded-[22px] p-6 transition-transform hover:-translate-y-1 ${bg}`}
            >
              <div className="flex items-center justify-between">
                <span className="grid size-[52px] place-items-center rounded-full bg-white/70">
                  <Icon className="size-5" strokeWidth={1.3} />
                </span>
                <ArrowUpRight className="size-4 text-ink/50" />
              </div>
              <div>
                <h3 className="text-[17px] font-medium tracking-tight">{name}</h3>
                <p className="text-[12.5px] text-ink/60">{handle}</p>
                <p className="mt-3 text-[13px] leading-snug text-ink/75">{text}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
