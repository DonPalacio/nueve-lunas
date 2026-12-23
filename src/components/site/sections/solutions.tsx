"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, HeartHandshake, Baby, Briefcase, Brain, Users, Sprout, type LucideIcon } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";

const cards: { title: string; text: string; icon: LucideIcon; bg: string }[] = [
  { title: "Psicología individual", text: "Para la ansiedad, el estrés, la tristeza, el duelo o ese momento en que ya no puedes con todo.", icon: Brain, bg: "bg-[#e6e0f8]" },
  { title: "Curso psicoprofiláctico", text: "Prepárate para el parto y la llegada de tu bebé, con menos dudas y más calma.", icon: Baby, bg: "bg-[#e6e0f8]" },
  { title: "Pareja y familia", text: "Aprendan a hablarse sin hacerse daño y a llegar a acuerdos.", icon: Users, bg: "bg-[#e6e0f8]" },
  { title: "Crianza", text: "Psicología infantil, de la adolescencia y asesorías en crianza.", icon: Sprout, bg: "bg-[#e6e0f8]" },
  { title: "Bienestar para empresas", text: "Cuida a tu equipo con espacios de escucha, talleres, encuentros y primeros auxilios psicológicos.", icon: Briefcase, bg: "bg-[#e6e0f8]" },
  { title: "Comunidad", text: "Actividades de salud mental para alcaldías, gobernaciones e instituciones.", icon: HeartHandshake, bg: "bg-[#e6e0f8]" },
];

const N = cards.length;
const FLY_Y = 460;
/** Inclinación de cada tarjeta cuando está al frente (la primera entra recta, las demás ladeadas). */
const TILT = [0, -9, -12, -13, -10, -11];
/** Tonos de los dos brillos del fondo para cada tarjeta (pasteles del sitio). */
const GLOWS: [string, string][] = [
  ["#cfe6ef", "#e6e0f8"],
  ["#e0d9f6", "#cfe6ef"],
  ["#d9edcb", "#e0d9f6"],
  ["#e6e0f8", "#d9edcb"],
  ["#cfe6ef", "#e0d9f6"],
  ["#e0d9f6", "#cfe6ef"],
];
/** Destellos del fondo: posición en %, tamaño en px y color. En móvil solo se ven los marcados con `sm`. */
const SPARKS: { x: number; y: number; size: number; color: string; sm?: boolean }[] = [
  { x: 14, y: 27, size: 30, color: "#7fbfd2", sm: true },
  { x: 23, y: 17, size: 13, color: "#b7a9ea" },
  { x: 31, y: 34, size: 18, color: "#f2b796" },
  { x: 41, y: 21, size: 12, color: "#7fbfd2", sm: true },
  { x: 58, y: 16, size: 20, color: "#b7a9ea", sm: true },
  { x: 69, y: 31, size: 12, color: "#7fbfd2" },
  { x: 80, y: 22, size: 26, color: "#f2b796", sm: true },
  { x: 90, y: 38, size: 14, color: "#7fbfd2" },
  { x: 9, y: 72, size: 14, color: "#f2b796" },
  { x: 21, y: 80, size: 22, color: "#b7a9ea", sm: true },
  { x: 35, y: 75, size: 12, color: "#7fbfd2" },
  { x: 66, y: 79, size: 15, color: "#f2b796", sm: true },
  { x: 77, y: 70, size: 28, color: "#7fbfd2", sm: true },
  { x: 88, y: 77, size: 13, color: "#b7a9ea" },
];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const stackRot = (i: number, d: number) => (i % 2 ? 1 : -1) * (2 + d * 1.2);

/** Coloca cada tarjeta según el progreso p ∈ [0, N-1]: la pasada sube y se endereza, las siguientes se apilan debajo. */
function layout(els: HTMLElement[], p: number) {
  els.forEach((el, i) => {
    const d = i - p;
    if (d < 0) {
      const t = Math.min(1, -d);
      gsap.set(el, {
        y: -t * FLY_Y,
        rotation: lerp(TILT[i], 0, Math.min(1, t * 1.6)),
        scale: 1,
        opacity: 1 - Math.max(0, t - 0.55) / 0.45,
        zIndex: N + 1,
      });
    } else {
      const dd = Math.min(d, 1);
      gsap.set(el, {
        y: d * 9,
        rotation: d >= 1 ? stackRot(i, d) : lerp(TILT[i], stackRot(i, 1), dd),
        scale: 1 - Math.min(d, 4) * 0.02,
        opacity: d > 3 ? 0 : 1,
        zIndex: N - Math.round(d),
      });
    }
  });
}

export function Solutions() {
  const root = useRef<HTMLElement>(null);
  const { scroller, scrollTo } = useScroller();
  const [index, setIndex] = useState(0);
  const stRef = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      if (!scroller) return;
      const els = gsap.utils.toArray<HTMLElement>(".sol-card");
      layout(els, 0);

      // el título (desenfocado) y la pila de tarjetas suben desde abajo al entrar
      const enter = { trigger: root.current, scroller, start: "top 95%", end: "top 15%", scrub: 0.8 };
      gsap.fromTo(".sol-title", { filter: "blur(14px)", y: 90, opacity: 0.4 }, { filter: "blur(0px)", y: 0, opacity: 1, ease: "none", scrollTrigger: enter });
      gsap.fromTo(".sol-stack", { y: 360 }, { y: 0, ease: "none", scrollTrigger: enter });
      gsap.fromTo(".sol-arrows", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: enter });

      gsap.fromTo(".sol-decor", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: enter });

      let tone = 0;
      // los destellos titilan cada uno a su ritmo, solo mientras la sección está a la vista
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const twinkles = gsap.utils.toArray<SVGElement>(".sol-spark").map((el, i) =>
          gsap.fromTo(
            el,
            { scale: 0.35, opacity: 0.1, rotation: -12 },
            { scale: 1, opacity: 0.85, rotation: 12, duration: 1.8 + (i % 4) * 0.45, delay: (i * 0.7) % 3.1, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true },
          ),
        );
        ScrollTrigger.create({
          trigger: root.current,
          scroller,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => twinkles.forEach((t) => (self.isActive ? t.play() : t.pause())),
        });
      });
      stRef.current = ScrollTrigger.create({
        trigger: root.current,
        scroller,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress * (N - 1);
          layout(els, p);
          const i = Math.round(p);
          setIndex(i);
          if (i !== tone) {
            tone = i;
            gsap.to(".sol-glow", { backgroundColor: (k: number) => GLOWS[i][k], duration: 1.1, ease: "power2.out", overwrite: "auto" });
          }
        },
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  const go = (dir: number) => {
    const st = stRef.current;
    if (!st) return;
    const next = Math.max(0, Math.min(N - 1, index + dir));
    scrollTo(st.start + (st.end - st.start) * (next / (N - 1)));
  };

  return (
    <section ref={root} className="relative" style={{ height: "calc(var(--frame-h) * 5)" }}>
      <div className="sticky top-0 overflow-hidden" style={{ height: "var(--frame-h)" }}>
        {/* fondo: brillos pastel y destellos, difuminados arriba y abajo para unirse con las secciones vecinas */}
        <div
          aria-hidden
          className="sol-decor pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]"
        >
          <div
            className="sol-glow absolute opacity-75 -left-[12%] top-[2%] size-[max(56vw,480px)] [mask-image:radial-gradient(closest-side,#000,transparent)]"
            style={{ backgroundColor: GLOWS[0][0] }}
          />
          <div
            className="sol-glow absolute opacity-75 -right-[12%] bottom-[0%] size-[max(56vw,480px)] [mask-image:radial-gradient(closest-side,#000,transparent)]"
            style={{ backgroundColor: GLOWS[0][1] }}
          />
          {SPARKS.map(({ x, y, size, color, sm }) => (
            <svg
              key={`${x}-${y}`}
              viewBox="0 0 100 100"
              width={size}
              height={size}
              className={`sol-spark absolute opacity-60 ${sm ? "" : "max-md:hidden"}`}
              style={{ left: `${x}%`, top: `${y}%`, color }}
            >
              <path fill="currentColor" d="M50 0C53 36 64 47 100 50C64 53 53 64 50 100C47 64 36 53 0 50C36 47 47 36 50 0Z" />
            </svg>
          ))}
        </div>

        <h2 className="sol-title absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[58%] whitespace-nowrap text-[clamp(40px,6.6vw,96px)] font-medium uppercase leading-none tracking-tight text-[#c9d8dd]">
          Nuestros servicios
        </h2>

        <div className="sol-arrows absolute left-[140px] top-[calc(50%+78px)] flex gap-1.5 max-lg:left-8">
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              onClick={() => go(dir)}
              aria-label={dir < 0 ? "Anterior" : "Siguiente"}
              className="grid size-[38px] place-items-center rounded-full border border-ink/70 transition-colors hover:bg-ink hover:text-white"
            >
              {dir < 0 ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          ))}
        </div>

        <div className="sol-stack absolute left-1/2 top-1/2 h-[190px] w-[336px] -translate-x-1/2 -translate-y-[44%]">
          {cards.map(({ title, text, icon: Icon, bg }) => (
            <article
              key={title}
              className="sol-card absolute inset-0 rounded-[26px] bg-[#f6f8f5] p-[26px] shadow-[0_14px_30px_-16px_rgba(0,0,0,0.25)] will-change-transform"
            >
              <div className="flex items-center gap-4">
                <span className={`grid size-[60px] place-items-center rounded-full ${bg}`}>
                  <Icon className="size-6" strokeWidth={1.3} />
                </span>
                <h3 className="text-[19px] font-medium tracking-tight">{title}</h3>
              </div>
              <p className="mt-4 text-[13px] leading-[1.25]">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
