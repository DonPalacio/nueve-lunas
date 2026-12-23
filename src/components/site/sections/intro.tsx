"use client";

import { useRef } from "react";
import { ArrowRight, BadgeCheck, Brain, HandHeart, HeartHandshake, HeartPulse, Route, Sprout, Users, type LucideIcon } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

type Pill = { icon: LucideIcon; bg: string };
type Token = string | Pill;

const pills: Pill[] = [
  { icon: HeartPulse, bg: "bg-sage" },
  { icon: Brain, bg: "bg-butter" },
  { icon: HandHeart, bg: "bg-mint" },
  { icon: Users, bg: "bg-periwinkle" },
];

const tokens: Token[] = [
  "Eso", "que", "sientes", "y", "piensas", "aquí", "tiene", "un", "lugar.",
  pills[0],
  "Te", "escuchamos", "sin", "juzgarte", pills[1],
  "y", "encontramos", "una", "solución", "a", "tu", "medida,",
  pills[2], "para", "ti,", "tu", "familia", "o", "tu", "equipo.", pills[3],
];

/** Palabras que quedan en negro al final del texto; el resto queda en gris. */
const strong = new Set(["sientes", "piensas", "escuchamos", "solución", "medida,", "familia", "equipo."]);

const cards = [
  {
    key: "flex",
    title: "Trato humano",
    text: "Aquí te escuchamos atentamente y a tu ritmo.",
    icon: Sprout,
    bg: "bg-[#e7f3d9]",
  },
  { key: "cerca", photo: "/images/workshop-blindfold-listening.webp", pos: "90% 30%", alt: "Dos mujeres con antifaces y audífonos; una de ellas apoya las manos junto a su rostro",icon: BadgeCheck, title: "Calidad", text: "Evaluamos constantemente la experiencia de quienes atendemos, para acompañarte cada vez mejor.", bg: "bg-butter" },
  {
    key: "integral",
    title: "Soluciones a tu medida",
    text: "No hay dos historias iguales, por eso construimos contigo el plan que necesitas.",
    icon: HeartHandshake,
    bg: "bg-mint",
    swoosh: true,
  },
  { key: "prof", photo: "/images/workshop-writing-note.webp", pos: "50% 45%", alt: "Hombre de camiseta turquesa escribiendo en una nota amarilla sobre una mesa",icon: Route, title: "Cada etapa de tu vida", text: "Situaciones personales, embarazo, crianza, pareja, vida laboral.", bg: "bg-periwinkle" },
] as const;

/** Cuántas palabras hay antes de cada icono, para sincronizarlo con el recorrido del texto. */
const wordsBefore = tokens.reduce<number[]>((acc, t, idx) => {
  if (typeof t !== "string") acc.push(tokens.slice(0, idx).filter((x) => typeof x === "string").length);
  return acc;
}, []);

/** Resaltado tipo marcador para leer el texto sobre las fotos; sigue cada línea en blanco. */
const marker = "box-decoration-clone rounded-[0.7em_0.25em_0.6em_0.3em] bg-white/70 px-2 py-0.5";

const ROW_GAP = 76;
const DOT = 46;

export function Intro() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller || !stage.current || !wrap.current) return;
      const q = gsap.utils.selector(root.current);
      const words = q(".in-word");
      const pillEls = q(".in-pill") as HTMLElement[];
      const flyEls = q(".in-fly") as HTMLElement[];
      const cardEls = q(".in-card") as HTMLElement[];
      const inners = q(".in-inner");
      const photos = q(".in-photo");
      // gestos de los iconos: valen en cualquier ancho de pantalla y se disparan también al pasar el mouse
      const gestures: { keyframes: gsap.TweenVars[] }[] = [
        // corazón: late dos veces
        { keyframes: [{ scale: 1.6, duration: 0.22 }, { scale: 1, duration: 0.2 }, { scale: 1.45, duration: 0.22 }, { scale: 1, duration: 0.3 }] },
        // cerebro: se mueve como pensando
        { keyframes: [{ rotate: -22, scale: 1.3, duration: 0.22 }, { rotate: 20, duration: 0.26 }, { rotate: -12, duration: 0.22 }, { rotate: 0, scale: 1, duration: 0.25 }] },
        // mano con corazón: rebota
        { keyframes: [{ y: -10, scale: 1.3, duration: 0.25 }, { y: 0, scale: 1, duration: 0.22 }, { y: -5, duration: 0.2 }, { y: 0, duration: 0.25 }] },
        // personas: salto pequeño
        { keyframes: [{ scale: 1.3, rotate: -8, duration: 0.28 }, { scale: 1, rotate: 0, duration: 0.4 }] },
      ];
      const offs: (() => void)[] = [];
      const gestureOf = pillEls.map((pill, i) => {
        const target = pill.querySelector(".in-pill-icon") ?? pill;
        const gesture = gsap.to(target, { keyframes: gestures[i].keyframes, ease: "power2.out", paused: true });
        const hover = () => {
          if (!gesture.isActive()) gesture.restart();
        };
        pill.addEventListener("mouseenter", hover);
        offs.push(() => pill.removeEventListener("mouseenter", hover));
        return gesture;
      });

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const stageBox = () => stage.current!.getBoundingClientRect();
        // centro de la "píldora" i dentro del escenario
        const pillCenter = (i: number) => {
          const r = pillEls[i].getBoundingClientRect();
          const s = stageBox();
          return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width };
        };
        // centro natural de la tarjeta i dentro del escenario (offset* ignora transforms)
        const cardGeom = (i: number) => {
          const c = cardEls[i];
          return {
            x: wrap.current!.offsetLeft + c.offsetLeft + c.offsetWidth / 2,
            y: wrap.current!.offsetTop + c.offsetTop + c.offsetHeight / 2,
            w: c.offsetWidth,
            h: c.offsetHeight,
          };
        };
        const rowCenter = (i: number) => ({
          x: stage.current!.clientWidth / 2 + (i - 1.5) * ROW_GAP,
          y: stage.current!.clientHeight / 2,
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            scroller,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });

        // 0–5: el texto se revela palabra por palabra y aparecen los iconos
        tl.fromTo(words, { opacity: 0.14 }, { opacity: 1, duration: 1, stagger: { amount: 4 } }, 0);
        // cada icono aparece y se anima justo cuando el recorrido del texto llega a él (atado al scroll, así se ve avanzar)
        const wordStep = 4 / (words.length - 1);
        pillEls.forEach((pill, i) => {
          const at = (wordsBefore[i] - 1) * wordStep + 0.5;
          const target = pill.querySelector(".in-pill-icon") ?? pill;
          tl.fromTo(pill, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at);
          tl.to(target, { keyframes: gestures[i].keyframes.map((k) => ({ ...k, duration: Number(k.duration ?? 0.25) * 2.4 })), ease: "power1.inOut" }, at + 0.2);
        });
        // 6–7: el texto se desvanece, los iconos se quedan
        tl.to(words, { opacity: 0, duration: 1 }, 6);
        // 7: los iconos pasan a elementos "volantes" que viajan hasta una fila central
        tl.set(pillEls, { opacity: 0 }, 7);
        flyEls.forEach((fly, i) => {
          // el clon vive invisible hasta el segundo 7; si no, tapa al icono real y no se ve su animación
          tl.fromTo(fly, { opacity: 0 }, { opacity: 1, duration: 0.01 }, 7);
          tl.fromTo(
            fly,
            { x: () => pillCenter(i).x - DOT / 2, y: () => pillCenter(i).y - DOT / 2 },
            {
              x: () => rowCenter(i).x - DOT / 2,
              y: () => rowCenter(i).y - DOT / 2,
              duration: 1,
              ease: "power2.inOut",
            },
            7,
          );
        });
        // 8: cada círculo se convierte en su tarjeta, que crece hasta su lugar
        tl.set(flyEls, { opacity: 0 }, 8);
        cardEls.forEach((card, i) => {
          tl.fromTo(
            card,
            {
              x: () => rowCenter(i).x - cardGeom(i).x,
              y: () => rowCenter(i).y - cardGeom(i).y,
              scaleX: () => DOT / cardGeom(i).w,
              scaleY: () => DOT / cardGeom(i).h,
              borderRadius: 220,
              opacity: 0,
            },
            { opacity: 1, duration: 0.01 },
            8,
          );
          tl.to(
            card,
            { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 22, duration: 1.6, ease: "power3.inOut" },
            8,
          );
        });
        // 9.2–10: aparece el contenido de cada tarjeta
        tl.fromTo(photos, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, 9.35);
        tl.fromTo(inners, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, 9.55);
        tl.fromTo(".in-cta", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 9.5);
        tl.to({}, { duration: 0.6 }, 10);
        // la capa de tarjetas no debe tapar los iconos del texto hasta que las tarjetas aparecen
        tl.set([...cardEls, ".in-cta"], { pointerEvents: "auto" }, 8);
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.set(flyEls, { opacity: 0 });
        // en pantallas chicas el icono se anima cuando entra en la vista
        pillEls.forEach((pill, i) =>
          ScrollTrigger.create({ trigger: pill, scroller, start: "top 85%", once: true, onEnter: () => void gestureOf[i].restart() }),
        );
        gsap.fromTo(words, { opacity: 0.2 }, {
          opacity: 1,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: { trigger: ".in-text", scroller, start: "top 80%", end: "bottom 55%", scrub: 0.5 },
        });
        // una debajo de otra: cada tarjeta entra cuando aparece
        cardEls.forEach((card, i) => {
          gsap.from(card, {
            y: 70,
            scale: 0.92,
            opacity: 0,
            duration: 1,
            delay: window.innerWidth >= 640 ? (i % 2) * 0.12 : 0,
            ease: "power3.out",
            scrollTrigger: { trigger: card, scroller, start: "top 88%" },
          });
        });
      });

      return () => {
        offs.forEach((off) => off());
        mm.revert();
      };
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section
      ref={root}
      id="servicios"
      className="relative lg:h-[calc(var(--frame-h)*4.4)]"
    >
      <div ref={stage} className="relative lg:sticky lg:top-0 lg:h-[var(--frame-h)] lg:overflow-hidden">
        <div className="in-text px-8 py-24 lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:px-[52px] lg:py-0">
          <p className="mx-auto max-w-[1100px] text-center text-[clamp(28px,3.9vw,50px)] font-medium leading-[1.22] tracking-tight">
            {tokens.map((t, i) => {
              if (typeof t === "string") {
                return (
                  <span
                    key={i}
                    className={`in-word mr-[0.26em] inline-block ${strong.has(t) ? "text-ink" : "text-[#8c8f8a]"}`}
                  >
                    {t}
                  </span>
                );
              }
              const Icon = t.icon;
              return (
                <span
                  key={i}
                  className={`in-pill relative mr-[0.26em] inline-grid size-[46px] translate-y-[0.12em] place-items-center overflow-hidden rounded-full ${t.bg}`}
                >
                  <Icon className="in-pill-icon size-[22px] origin-center text-ink" strokeWidth={1.4} />
                </span>
              );
            })}
          </p>
        </div>

        {/* iconos que viajan desde el texto hasta la fila central (solo escritorio) */}
        {pills.map((p, i) => {
          const Icon = p.icon;
          return (
            <span
              key={i}
              className={`in-fly pointer-events-none absolute left-0 top-0 z-10 hidden size-[46px] place-items-center overflow-hidden rounded-full opacity-0 lg:grid ${p.bg}`}
            >
              <Icon className="size-[22px] text-ink" strokeWidth={1.4} />
            </span>
          );
        })}

        <div
          ref={wrap}
          className="relative px-[34px] pb-24 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-[calc(50%-192px)] lg:pb-0"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <article
                key={c.key}
                className={`in-card relative h-[304px] overflow-hidden rounded-[22px] will-change-transform lg:opacity-0 ${c.bg}`}
              >
                {"photo" in c ? (
                  <>
                    <Photo src={c.photo} position={c.pos} alt={c.alt} className="in-photo absolute inset-0" />
                    <div className="in-inner absolute inset-0 flex flex-col items-start justify-between p-[18px]">
                      <div>
                        <span className="grid size-[58px] place-items-center rounded-full bg-white/70">
                          <c.icon className="size-5" strokeWidth={1.4} />
                        </span>
                        <h3 className="mt-[22px] text-[21px] font-medium leading-[1.6] tracking-tight">
                          <span className={marker}>{c.title}</span>
                        </h3>
                      </div>
                      <p className="max-w-[250px] text-[14px] leading-[1.75]">
                        <span className={marker}>{c.text}</span>
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="in-inner flex h-full flex-col justify-between p-[18px]">
                    {"swoosh" in c && (
                      <svg viewBox="0 0 260 304" className="pointer-events-none absolute inset-0 size-full text-periwinkle" fill="none">
                        <path d="M0 200 C40 330 90 290 120 240 L160 304 L190 300 L140 220 C170 160 230 190 250 304" stroke="currentColor" strokeWidth="26" strokeLinecap="round" />
                      </svg>
                    )}
                    <div className="relative">
                      <span className="grid size-[58px] place-items-center rounded-full bg-white/70">
                        <c.icon className="size-5" strokeWidth={1.4} />
                      </span>
                      <h3 className="mt-[22px] text-[21px] font-medium tracking-tight">{c.title}</h3>
                    </div>
                    <p className="relative max-w-[210px] text-[14px] leading-snug">{c.text}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="in-cta mt-10 flex justify-center">
            <a
              href="https://wa.me/573013191254"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#3b3d39] px-6 py-3 text-[13px] text-white transition-transform hover:scale-[1.04]"
            >
              Quiero mi primera cita
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
