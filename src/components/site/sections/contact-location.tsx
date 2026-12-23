"use client";

import { useRef } from "react";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

// Sede actual (barrio Los Alpes), según las licencias de funcionamiento del ICBF.
const address = "Carrera 16 # 8-26, Los Alpes, Pereira, Risaralda";
const mapQuery = encodeURIComponent("Carrera 16 #8-26, Los Alpes, Pereira, Risaralda, Colombia");
const mapEmbed = `https://www.google.com/maps?q=${mapQuery}&z=17&output=embed`;
const mapLink = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

const info = [
  { icon: MapPin, label: address, href: mapLink },
  { icon: Phone, label: "+57 301 319 1254", href: "tel:+573013191254" },
  { icon: Mail, label: "infonuevelunaspereira@gmail.com", href: "mailto:infonuevelunaspereira@gmail.com" },
  // horario por confirmar con la fundación (importar Clock de lucide-react al activarlo)
  // { icon: Clock, label: "Lunes a sábado, 8:00 a 19:00", href: undefined },
];

export function ContactLocation() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 78%" };
        gsap.from(".cl-head > *", { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: st });
        gsap.from(".cl-card", { opacity: 0, y: 26, duration: 0.8, stagger: 0.08, delay: 0.15, ease: "power3.out", scrollTrigger: st });
        gsap.from(".cl-info-in", { opacity: 0, x: 24, duration: 0.8, stagger: 0.09, delay: 0.25, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="px-[18px] py-24">
      <div className="mx-auto max-w-[1180px]">
        <header className="cl-head mx-auto flex max-w-[640px] flex-col items-center px-4 text-center">
          <span className="rounded-full bg-[#d6ebf2] px-4 py-1.5 text-[12px]">Visítanos</span>
          <h2 className="mt-5 text-[clamp(28px,3.6vw,48px)] font-medium leading-[1.08] tracking-tight">
            <WordReveal text="Dónde estamos" start="top 85%" end="top 50%" />
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-snug text-[#6f736d]">
            Te esperamos en nuestra sede del barrio Los Alpes, en Pereira.
          </p>
        </header>

        <div className="mt-14 grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <div className="cl-card relative min-h-[360px] overflow-hidden rounded-[22px] bg-white md:min-h-[460px]">
            <iframe
              title={`Mapa: ${address}`}
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 size-full border-0"
            />
          </div>

          <aside className="cl-card flex flex-col justify-between gap-8 rounded-[22px] bg-sage p-7 md:p-9">
            <div>
              <h3 className="cl-info-in text-[20px] font-medium tracking-tight">Habla con nosotros directamente</h3>
              <ul className="mt-6 flex flex-col gap-4">
                {info.map(({ icon: Icon, label, href }) => {
                  const row = (
                    <span className="flex items-start gap-3 text-[13.5px] leading-snug text-ink/80">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white/70">
                        <Icon className="size-4" strokeWidth={1.4} />
                      </span>
                      {label}
                    </span>
                  );
                  return (
                    <li key={label} className="cl-info-in">
                      {href ? (
                        <a
                          href={href}
                          {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                          className="transition-opacity hover:opacity-70"
                        >
                          {row}
                        </a>
                      ) : (
                        row
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-info-in inline-flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3 text-[13px] text-white transition-transform hover:scale-[1.03]"
            >
              Cómo llegar <ArrowUpRight className="size-3.5" />
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
