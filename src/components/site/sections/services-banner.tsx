"use client";

import { Fragment, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

const phrase = "Nadie debería atravesar solo un momento difícil";

/** Fotos que se van turnando en las burbujas. */
const photos = [
  { label: "Psicología individual", src: "/images/therapy-talk.webp", position: "50% 35%" },
  { label: "Curso psicoprofiláctico", src: "/images/maternity-course-faces.webp", position: "50% 40%" },
  { label: "Talleres", src: "/images/workshop-blindfold-listening.webp", position: "80% 30%" },
  { label: "Empresas", src: "/images/company-team-workshop.webp", position: "46% 40%" },
  { label: "Comunidad", src: "/images/outreach-route-guidance.webp", position: "50% 30%" },
  { label: "Pareja y familia", src: "/images/person-denim.webp", position: "40% 50%" },
];

/** Puntos donde puede salir una burbuja, siempre asomada por un borde del banner para no tapar el texto. */
const slots: { edge: "top" | "bottom"; place: string; tilt: number; mobile: boolean }[] = [
  { edge: "top", place: "left-[6%] -top-16 md:left-[8%] md:-top-24", tilt: -4, mobile: true },
  { edge: "top", place: "left-[41%] -top-16 md:-top-20", tilt: 3, mobile: false },
  { edge: "top", place: "left-[59%] -top-16 md:left-[73%] md:-top-24", tilt: 4, mobile: true },
  { edge: "bottom", place: "left-[8%] -bottom-16 md:left-[15%] md:-bottom-24", tilt: 3, mobile: true },
  { edge: "bottom", place: "left-[45%] -bottom-16 md:-bottom-20", tilt: -3, mobile: false },
  { edge: "bottom", place: "left-[57%] -bottom-16 md:left-[72%] md:-bottom-24", tilt: -4, mobile: true },
];

type Bubble = { slot: number; photo: number };

/** En móvil solo se ven las dos primeras. */
const initial: Bubble[] = [
  { slot: 0, photo: 0 },
  { slot: 5, photo: 1 },
  { slot: 2, photo: 2 },
];

/** Segundos entre un cambio y el siguiente (cada vez cambia una sola burbuja). */
const SWAP_SECONDS = 4.5;

const support = ["Te escuchamos", "Sin juicios", "A tu ritmo", "Con respaldo profesional"];

/**
 * Corte entre las tarjetas de servicios y el bloque de empresas: una foto que se abre hasta ocupar
 * todo el ancho mientras se baja, con dos filas de texto que corren en sentidos opuestos y se
 * aceleran con el scroll.
 */
export function ServicesBanner() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();
  const [bubbles, setBubbles] = useState(initial);

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".sb-frame",
          { clipPath: "inset(9% 12% 9% 12% round 40px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: root.current, scroller, start: "top 95%", end: "top 25%", scrub: 0.6 } },
        );
        gsap.fromTo(
          ".sb-img",
          { yPercent: -7, scale: 1.18 },
          { yPercent: 7, scale: 1.18, ease: "none", scrollTrigger: { trigger: root.current, scroller, start: "top bottom", end: "bottom top", scrub: true } },
        );

        // las burbujas brotan desde su puntita cuando el banner ya casi está abierto, y se recogen al volver a subir
        gsap.from(".sb-bubble", {
          scale: 0.2,
          opacity: 0,
          duration: 1.6,
          stagger: 0.25,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, scroller, start: "top 48%", toggleActions: "play none none reverse" },
        });
        // vaivén corto de lado a lado, cada una a su ritmo
        gsap.utils.toArray<HTMLElement>(".sb-float").forEach((el, i) => {
          gsap.fromTo(el, { x: -12, rotation: -1.5 }, { x: 12, rotation: 1.5, duration: 2.4 + i * 0.45, ease: "sine.inOut", repeat: -1, yoyo: true });
          gsap.fromTo(el, { y: -4 }, { y: 4, duration: 1.9 + i * 0.35, ease: "sine.inOut", repeat: -1, yoyo: true });
        });

        // cada pista lleva dos copias iguales: al correr media pista el bucle no se nota
        const loops = [
          gsap.fromTo(".sb-track-a", { xPercent: 0 }, { xPercent: -50, duration: 34, ease: "none", repeat: -1, paused: true }),
          gsap.fromTo(".sb-track-b", { xPercent: -50 }, { xPercent: 0, duration: 44, ease: "none", repeat: -1, paused: true }),
        ];
        const speed = { v: 1 };
        const apply = () => loops.forEach((l) => l.timeScale(speed.v));
        // con el scroll las filas toman impulso y luego vuelven a su paso tranquilo
        ScrollTrigger.create({
          trigger: root.current,
          scroller,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 4);
            if (boost <= speed.v) return;
            speed.v = boost;
            gsap.to(speed, { v: 1, duration: 1.4, ease: "power2.out", overwrite: true, onUpdate: apply });
          },
        });
      });

      // por turnos, una burbuja se esconde y sale en otro punto libre con la siguiente foto
      const rotate = (count: number, mobile: boolean) => {
        const pops = gsap.utils.toArray<HTMLElement>(".sb-pop").slice(0, count);
        let live = initial;
        let turn = 0;
        let lastPhoto = initial.length - 1;

        const swap = (i: number) => {
          const others = live.filter((_, k) => k !== i && k < count).map((b) => b.slot);
          let free = slots.map((_, s) => s).filter((s) => s !== live[i].slot && !others.includes(s) && (!mobile || slots[s].mobile));
          // que no queden todas en el mismo borde
          const edges = new Set(others.map((s) => slots[s].edge));
          if (edges.size === 1) free = free.filter((s) => !edges.has(slots[s].edge));
          lastPhoto = (lastPhoto + 1) % photos.length;
          const next = { slot: gsap.utils.random(free), photo: lastPhoto };
          live = live.map((b, k) => (k === i ? next : b));
          setBubbles(live);
        };

        const clock = gsap.to({}, {
          duration: SWAP_SECONDS,
          repeat: -1,
          paused: true,
          onRepeat: () => {
            const i = turn;
            turn = (turn + 1) % count;
            gsap.to(pops[i], {
              scale: 0.2,
              opacity: 0,
              duration: 1,
              ease: "sine.inOut",
              onComplete: () => {
                swap(i);
                // nace pequeña y crece hasta su tamaño
                gsap.to(pops[i], { scale: 1, opacity: 1, duration: 1.6, delay: 0.15, ease: "power3.out" });
              },
            });
          },
        });
        ScrollTrigger.create({
          trigger: root.current,
          scroller,
          start: "top 45%",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? clock.play() : clock.pause()),
        });
        return () => {
          gsap.killTweensOf(pops);
          gsap.set(pops, { clearProps: "all" });
          setBubbles(initial);
        };
      };
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => rotate(3, false));
      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767.98px)", () => rotate(2, true));
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="relative z-10 w-full pb-20 pt-16 md:pb-28 md:pt-20">
      <div className="relative">
        <div className="sb-frame relative isolate flex [contain:paint] min-h-[300px] flex-col justify-center overflow-hidden md:min-h-[clamp(340px,calc(var(--frame-h)*0.5),460px)]">
          <Photo src="/images/stacking-hands.webp" position="50% 50%" sizes="100vw" className="sb-img absolute inset-0" />
          {/* velo azul del logo para que la frase se lea */}
          <div aria-hidden className="absolute inset-0 bg-[#003f55]/65" />

          {/* la frase completa para lectores de pantalla; con "reducir movimiento" se ve fija en vez de las filas */}
          <p className="sr-only text-balance text-center font-medium leading-[1.08] tracking-[-0.03em] text-white motion-reduce:not-sr-only motion-reduce:relative motion-reduce:mx-auto motion-reduce:max-w-[1000px] motion-reduce:px-10 motion-reduce:text-[clamp(32px,5vw,72px)]">
            {phrase}
          </p>

          <div aria-hidden className="relative motion-reduce:hidden">
            <div className="sb-track-a flex w-max text-[clamp(46px,7.4vw,112px)] font-medium leading-[1.1] tracking-[-0.035em] text-white">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center whitespace-nowrap">
                  <span>{phrase}</span>
                  <span className="mx-[0.35em] size-[0.16em] rounded-full bg-[#fbd5bd]" />
                </div>
              ))}
            </div>

            <div className="sb-track-b mt-5 flex w-max text-[clamp(20px,2.4vw,36px)] font-medium leading-[1.2] tracking-[-0.02em] text-white/65 md:mt-7">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center whitespace-nowrap">
                  {[...support, ...support, ...support].map((t, i) => (
                    <Fragment key={i}>
                      <span>{t}</span>
                      <span className="mx-[0.9em] size-[0.28em] rounded-full bg-[#fbd5bd]" />
                    </Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {bubbles.map((b, i) => {
          const { edge, place, tilt } = slots[b.slot];
          const origin = edge === "top" ? "origin-bottom" : "origin-top";
          return (
            <div key={i} aria-hidden className={`sb-bubble absolute z-10 ${origin} ${place} ${i === 2 ? "hidden md:block" : ""}`}>
              <div className={`sb-pop ${origin}`}>
                <div className="sb-float">
                  <div
                    className={`relative flex w-[124px] rounded-[18px] border border-white/55 bg-white/20 p-1.5 shadow-[0_16px_34px_-20px_rgba(0,50,70,0.55)] backdrop-blur-lg md:w-[184px] md:rounded-[22px] ${edge === "top" ? "flex-col" : "flex-col-reverse"}`}
                    style={{ rotate: `${tilt}deg` }}
                  >
                    {/* la puntita siempre apunta hacia la frase */}
                    <span
                      className={`absolute left-1/2 h-2 w-4 -translate-x-1/2 bg-white/45 ${
                        edge === "top" ? "top-full [clip-path:polygon(0_0,100%_0,50%_100%)]" : "bottom-full [clip-path:polygon(50%_0,100%_100%,0_100%)]"
                      }`}
                    />
                    {/* la etiqueta queda del lado que toca el banner, para que el texto blanco se lea.
                        todas las fotos ya están cargadas dentro: al cambiar no hay parpadeo */}
                    <div className="relative h-[66px] overflow-hidden rounded-[13px] md:h-[100px] md:rounded-[17px]">
                      {photos.map((p, k) => (
                        <Photo key={p.src} src={p.src} position={p.position} sizes="184px" className={`absolute inset-0 ${k === b.photo ? "" : "opacity-0"}`} />
                      ))}
                    </div>
                    <p className={`px-1 text-center text-[11px] font-semibold leading-tight tracking-tight text-white [text-shadow:0_1px_6px_rgba(0,40,55,0.55)] md:text-[13px] ${edge === "top" ? "pb-0.5 pt-1.5" : "pb-1.5 pt-0.5"}`}>
                      {photos[b.photo].label}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
