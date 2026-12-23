"use client";

import { useRef } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

/**
 * Cifras tomadas del propio sitio: atendiendo desde marzo de 2013 (13 años en 2026, actualizar cada año),
 * 19 personas en "Nuestro equipo" y 7 enfoques en "Cómo te acompañamos".
 */
const stats = [
  { value: 13, label: "Años acompañando procesos" },
  { value: 19, label: "Personas en el equipo" },
  { value: 7, label: "Enfoques terapéuticos" },
];

const address = "Carrera 16 #8-26, Los Alpes, Pereira, Risaralda, Colombia";
const mapLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

export function About() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, scroller, start: "top 75%" } });
        tl.from(".ab-card", { opacity: 0, y: 40, duration: 1, ease: "expo.out" }, 0)
          .from(".ab-media", { clipPath: "inset(0 100% 0 0 round 22px)", duration: 1.3, ease: "expo.out" }, 0.1)
          .from(".ab-img", { scale: 1.2, duration: 1.8, ease: "power2.out" }, 0.1)
          .from(".ab-in", { opacity: 0, y: 24, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 0.35);

        // las cifras cuentan desde cero hasta su valor
        gsap.utils.toArray<HTMLElement>(".ab-num").forEach((el, i) => {
          const counter = { n: 0 };
          const render = () => (el.textContent = String(Math.round(counter.n)));
          render();
          tl.to(counter, { n: stats[i].value, duration: 1.6, ease: "power2.out", onUpdate: render }, 0.7);
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="w-full px-[18px] py-8">
      <div className="ab-card mx-auto grid max-w-[1400px] gap-2 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#e6f2f6] via-[#eef6f9] to-[#f6fafb] p-2 md:grid-cols-[1fr_1.05fr] md:p-3">
        {/* foto real del equipo */}
        <div className="ab-media relative min-h-[300px] overflow-hidden rounded-[22px] md:min-h-[480px]">
          <Photo
            src="/images/team/group.webp"
            alt="Equipo de la IPS Nueve Lunas"
            sizes="(min-width: 768px) 50vw, 100vw"
            position="50% 45%"
            className="ab-img absolute inset-0"
          />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md md:bottom-5 md:left-5">
            <span className="size-1.5 rounded-full bg-white" aria-hidden />
            Nuestro equipo en Pereira
          </span>
        </div>

        <div className="flex flex-col justify-center gap-8 px-4 py-8 md:px-10 md:py-10 xl:px-14">
          <div>
            <span className="ab-in inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
              <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
              Sobre Nueve Lunas
            </span>
            <h2 className="ab-in mt-4 text-balance text-[clamp(30px,3.4vw,48px)] font-medium leading-[1.05] tracking-[-0.025em]">
              Un equipo cercano, a tu lado
            </h2>
            <p className="ab-in mt-4 max-w-[500px] text-[15.5px] leading-[1.7] text-ink/65">
              Somos un equipo de psicología que acompaña a personas, gestantes, familias y organizaciones en Pereira, con un
              trato cálido y profesional.
            </p>
          </div>

          {/* cifras en una franja blanca con divisores */}
          <ul className="ab-in grid grid-cols-3 divide-x divide-ink/[0.08] rounded-[22px] border border-white bg-white/70 py-5">
            {stats.map((s) => (
              <li key={s.label} className="px-4 md:px-6">
                <p className="ab-num text-[clamp(28px,3vw,42px)] font-medium leading-none tracking-tight tabular-nums">{s.value}</p>
                <p className="mt-2 text-[12px] leading-snug text-ink/55">{s.label}</p>
              </li>
            ))}
          </ul>

          {/* dirección real con enlace para llegar */}
          <a
            href={mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ab-in group flex items-center gap-3 self-start rounded-full border border-ink/[0.08] bg-white py-1.5 pl-1.5 pr-4 text-[13px] text-ink/75 transition-colors hover:border-[#0080a5]/40"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5]">
              <MapPin className="size-4" strokeWidth={1.7} />
            </span>
            <span>
              Carrera 16 #8-26, Los Alpes · Pereira
              <span className="ml-2 inline-flex items-center gap-0.5 font-medium text-[#0080a5]">
                Cómo llegar
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
