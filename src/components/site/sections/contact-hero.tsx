"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";

const title = "Hablemos";
const lede = "El primer paso es el más importante";

const channels: { icon: LucideIcon; label: string; value: string; href: string }[] = [
  { icon: Phone, label: "Llamar", value: "+57 301 319 1254", href: "tel:+573013191254" },
  { icon: MessageCircle, label: "WhatsApp", value: "Escríbenos por chat", href: "https://wa.me/573013191254" },
  { icon: Mail, label: "Correo", value: "infonuevelunaspereira@gmail.com", href: "mailto:infonuevelunaspereira@gmail.com" },
];

// Arco de 9 lunas (el nombre de la fundación): mismo tamaño y mismo color para
// las nueve, como el anillo de puntos del logo — solo cambia cuánto círculo se
// ve, de un hilo de luz (primera) a un círculo completo (novena).
const MOON_COUNT = 9;
const ARC_VB_W = 1200;
const ARC_VB_H = 340;
const ARC_MARGIN_X = 90;
const ARC_BASE_Y = 268;
const ARC_LIFT = 150;
const MOON_R = 58;
const ARC_COLOR = "#0080a5"; // azul del logo
const ARC_OPACITY = 0.13;

const moonArc = Array.from({ length: MOON_COUNT }, (_, i) => {
  const t = i / (MOON_COUNT - 1); // 0 (más delgada) → 1 (más llena)
  const u = t * 2 - 1; // -1 … 1, arco parejo como un fragmento del anillo
  const cx = ARC_MARGIN_X + t * (ARC_VB_W - 2 * ARC_MARGIN_X);
  const cy = ARC_BASE_Y - ARC_LIFT * (1 - u * u);
  const phase = 0.06 + t * 0.94; // 0.06 = apenas un hilo de luz, 1 = círculo completo
  const maskOffset = phase * 2 * MOON_R;
  return { cx, cy, maskOffset };
});

/** Parte una palabra en letras para revelarlas una a una, como si se dijeran en voz alta. */
function Letters({ word }: { word: string }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {word.split("").map((c, i) => (
        <span key={i} className="cxh-char inline-block whitespace-pre">
          {c}
        </span>
      ))}
    </span>
  );
}

export function ContactHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // por si quedó algún tween suelto de una recarga anterior (hot-reload), se mata antes de crear los nuevos
        gsap.killTweensOf(".cxh-hand, .cxh-hand-wave, .cxh-orb, .cxh-orb-glow, .cxh-wave-lines, .cxh-arc-moon");

        const tl = gsap.timeline({ delay: 0.3, defaults: { ease: "power3.out" } });
        tl.from(".cxh-pill", { opacity: 0, y: -8, duration: 0.5 }, 0)
          .from(".cxh-orb", { scale: 0, duration: 0.6, ease: "back.out(2.4)" }, 0.1)
          .from(".cxh-orb-glow", { opacity: 0, scale: 0.5, duration: 0.9 }, 0.15)
          .from(".cxh-hand", { scale: 0, duration: 0.5, stagger: 0.1, ease: "back.out(2.6)" }, 0.45)
          .from(".cxh-bubble", { opacity: 0, scale: 0.7, transformOrigin: "left center", duration: 0.5, ease: "back.out(2.2)" }, 0.6)
          .from(".cxh-char", { opacity: 0, filter: "blur(12px)", y: 14, duration: 0.7, stagger: 0.035 }, 0.15)
          .from(".cxh-lede", { opacity: 0, y: 16, duration: 0.7 }, 0.55)
          .from(".cxh-in", { opacity: 0, y: 16, duration: 0.7 }, 0.7)
          .from(".cxh-rule", { scaleX: 0, duration: 0.9, ease: "expo.out" }, 0.95)
          .from(".cxh-row", { opacity: 0, x: -16, duration: 0.6, stagger: 0.1 }, 1.15);

        // la cabeza y su resplandor quedan quietos después de aparecer; lo único que se mueve es la mano que saluda

        // la mano derecha queda quieta; la izquierda está levantada y saluda de lado a lado, sin parar
        gsap.set(".cxh-hand-wave", { rotate: -26, transformOrigin: "50% 85%" });
        gsap.to(".cxh-hand-wave", { rotate: 10, duration: 0.45, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.1 });
        // onditas de movimiento junto a la mano, parpadean con cada vaivén
        gsap.to(".cxh-wave-lines", { opacity: 0.85, duration: 0.45, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.1 });
        // ojo: solo la mano que saluda flota; la derecha no lleva ninguna animación continua

        // el arco de lunas se abre de adentro hacia afuera, muy sutil
        gsap.from(".cxh-arc-moon", {
          opacity: 0,
          scale: 0.6,
          transformOrigin: "center",
          duration: 1.3,
          stagger: { each: 0.06, from: "center" },
          ease: "power2.out",
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root}>
      <div className="relative overflow-hidden bg-gradient-to-b from-[#e0eff4] from-55% to-white px-6 pt-[184px] pb-20 md:px-16 md:pt-[216px] md:pb-28">
        <svg
          viewBox={`0 0 ${ARC_VB_W} ${ARC_VB_H}`}
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 z-0 h-[220px] w-full sm:top-14 sm:h-[290px] md:top-20 md:h-[360px]"
        >
          <defs>
            {moonArc.map((m, i) => (
              <mask key={i} id={`cxh-arc-mask-${i}`} maskUnits="userSpaceOnUse" x={0} y={0} width={ARC_VB_W} height={ARC_VB_H}>
                <rect x={0} y={0} width={ARC_VB_W} height={ARC_VB_H} fill="white" />
                <circle cx={m.cx + m.maskOffset} cy={m.cy} r={MOON_R} fill="black" />
              </mask>
            ))}
          </defs>
          {moonArc.map((m, i) => (
            <circle
              key={i}
              // en móvil se muestran solo 5 de las 9, para no saturar un panel angosto
              className={`cxh-arc-moon ${i % 2 === 1 ? "hidden sm:block" : ""}`}
              cx={m.cx}
              cy={m.cy}
              r={MOON_R}
              fill={ARC_COLOR}
              fillOpacity={ARC_OPACITY}
              mask={`url(#cxh-arc-mask-${i})`}
            />
          ))}
        </svg>

        <div className="relative z-10 mx-auto max-w-[1100px]">
          <div className="cxh-pill flex w-fit items-center gap-3.5">
            <div className="relative shrink-0">
              {/* resplandor */}
              <div
                aria-hidden
                className="cxh-orb-glow pointer-events-none absolute -inset-3 -z-10 rounded-full blur-xl md:-inset-4"
                style={{ background: "radial-gradient(circle, rgba(0,128,165,0.3), rgba(157,182,224,0.3) 55%, transparent 75%)" }}
              />
              {/* mascota de ejemplo: generada por IA, reemplazar por una ilustración propia antes de publicar.
                  la imagen ya viene recortada en óvalo parejo (no es una capa separada detrás) */}
              <Image
                src="/images/mascot-oval-v2.webp"
                alt="Personaje de Nueve Lunas saludando"
                width={132}
                height={78}
                priority
                className="cxh-orb relative z-10 h-[39px] w-[66px] select-none rounded-full border border-gray-200 md:h-[44px] md:w-[74px]"
              />
              {/* mano derecha: suelta junto a la cabeza, quieta */}
              <span
                aria-hidden
                className="cxh-hand absolute bottom-0.5 -right-2 h-5 w-2.5 rounded-full border border-gray-200 bg-white shadow-[0_2px_4px_rgba(60,70,110,0.2)] md:h-6 md:w-3"
              />
              {/* mano izquierda: levantada, es la que saluda de lado a lado sin parar */}
              <span
                aria-hidden
                className="cxh-hand cxh-hand-wave absolute -left-2 -top-1 h-5 w-2.5 rounded-full border border-gray-200 bg-white shadow-[0_2px_4px_rgba(60,70,110,0.2)] md:h-6 md:w-3"
              />
              {/* onditas de movimiento, aparecen y desaparecen junto con cada saludo */}
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                className="cxh-wave-lines pointer-events-none absolute -left-1.5 -top-3 size-4 text-gray-300 opacity-0 md:-left-2 md:-top-3.5 md:size-5"
              >
                <path d="M2 7 Q7 7 7 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                <path d="M2 12 Q9 12 9 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                <path d="M2 17 Q11 17 11 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <span className="cxh-bubble relative self-start -mt-1 rounded-2xl border border-[#dbe4f3] bg-white px-3 py-1.5 text-[11px] font-medium leading-snug text-ink shadow-[0_14px_30px_-16px_rgba(40,40,70,0.35)]">
              Hola, bienvenido
              <span aria-hidden className="absolute -left-[4px] top-1/2 z-10 size-3 -translate-y-1/2 rotate-45 border-b border-l border-[#dbe4f3] bg-white" />
            </span>
          </div>

          <h1 className="mt-6 text-[clamp(56px,10vw,138px)] font-medium leading-[0.92] tracking-tight">
            <Letters word={title} />
          </h1>
          <p className="cxh-lede -mt-1 text-[clamp(22px,2.8vw,36px)] font-normal leading-[1.2] tracking-tight text-ink/55 md:-mt-3">
            {lede}
          </p>

          <p className="cxh-in mt-8 max-w-[460px] text-[15px] leading-relaxed text-ink/70">
            Sin formularios eternos ni respuestas automáticas: un profesional de nuestro equipo te contesta en menos
            de 24 horas, sin compromiso.
          </p>

          <p className="cxh-in mt-14 text-[12px] text-ink/40">Tres formas directas de escribirnos, sin vueltas</p>
          <div className="cxh-rule mt-3 h-px w-full bg-ink/15" style={{ transformOrigin: "left center" }} />

          <div className="flex flex-col md:flex-row">
            {channels.map(({ icon: Icon, label, value, href }, i) => (
              <a
                key={label}
                href={href}
                className={`cxh-row group flex flex-1 items-center justify-between gap-4 border-b border-ink/10 py-6 transition-transform duration-300 hover:translate-x-1 md:justify-start md:gap-5 md:border-b-0 md:border-l md:border-ink/10 md:px-8 md:py-8 ${i === 0 ? "md:border-l-0 md:pl-0" : ""
                  }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon className="size-[18px] shrink-0 text-ink/50 transition-colors duration-300 group-hover:text-ink" strokeWidth={1.4} />
                  <span>
                    <span className="block text-[12px] text-ink/45">{label}</span>
                    <span className="relative inline-block text-[15px] font-medium">
                      {value}
                      <span className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-ink transition-transform duration-300 group-hover:scale-x-100" />
                    </span>
                  </span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 -translate-x-1 text-ink/30 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:ml-auto" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
