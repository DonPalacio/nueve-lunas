"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { ArrowRight, ChevronDown, LogIn, Plus, Star } from "lucide-react";
import { NAV_STYLE } from "../nav-style";
import { gsap, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";
import { AnimatedTooltip, type TooltipPerson } from "../animated-tooltip";
import { Brush, type BrushVariant } from "../brush";

type Token = { t: string; brush?: BrushVariant };

/** Titular (texto del cliente, no cambiarlo), una fila por línea; las palabras clave llevan un pincelazo. */
const lines: Token[][] = [
  [{ t: "Un" }, { t: "espacio" }, { t: "seguro,", brush: 0 }, { t: "profesional,", brush: 2 }],
  [{ t: "humano", brush: 0 }, { t: "y" }, { t: "sin juicios,", brush: 1 }],
  [{ t: "para" }, { t: "avanzar" }, { t: "con" }, { t: "calma" }, { t: "y" }, { t: "seguridad." }],
];

/** Nombres y roles de ejemplo para la etiqueta; cámbialos por los reales. El zoom de la cara del medio es mayor porque sale más lejos en la foto. */
const people: TooltipPerson[] = [
  { id: 1, name: "Camila R.", designation: "Psicóloga clínica", face: "a" },
  { id: 2, name: "Sofía L.", designation: "Orientadora familiar", face: "b" },
  { id: 3, name: "Andrés M.", designation: "Terapeuta", face: "c", zoom: 7.5 },
  { id: 4, name: "Daniel T.", designation: "Psiquiatra", face: "d" },
  { id: 5, name: "Valentina P.", designation: "Acompañante", face: "e" },
];

/** Segunda foto del hero: versión horizontal en escritorio y tablet, y vertical en móvil. */
const { props: bench } = getImageProps({
  src: "/images/hero-bench.webp",
  alt: "",
  width: 2688,
  height: 1512,
  // con el marco más alto que ancho la foto se ve mucho más ancha que la pantalla
  sizes: "(orientation: portrait) 250vw, 110vw",
});
const { props: benchMobile } = getImageProps({
  src: "/images/hero-bench-mobile.webp",
  alt: "",
  width: 1200,
  height: 2300,
  sizes: "110vw",
});

/**
 * Palabra dentro de una máscara: sube desde abajo al entrar, como los títulos de las demás secciones.
 * Las palabras clave llevan un pincelazo pastel con el texto oscuro encima, para que se lean sobre el trazo claro.
 */
function Word({ t, brush, id }: Token & { id: string }) {
  return (
    <span className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden whitespace-nowrap pb-[0.14em] align-bottom">
      {brush !== undefined ? (
        <span className="hero-word relative inline-block px-[0.16em] text-ink [text-shadow:none]">
          <Brush variant={brush} id={id} className="hero-brush" />
          <span className="relative">{t}</span>
        </span>
      ) : (
        <span className="hero-word inline-block">{t}</span>
      )}
    </span>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { scroller, scrollTo } = useScroller();
  // en móvil y tablet los avatares van a la mitad de tamaño
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // con "reducir movimiento" todo se muestra ya terminado
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hero-veil", { opacity: 0 });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.to(".hero-veil", { opacity: 0, duration: 1.1, ease: "power1.inOut" })
          // los avatares salen apilados desde el primero
          // un solo tween con valores finales explícitos: así ninguno se queda a medio escalar
          .fromTo(
            ".hero-avatar",
            { scale: 0.4, opacity: 0, x: (i) => -56 * i },
            { scale: 1, opacity: 1, x: 0, duration: 1, ease: "back.out(1.4)" },
            0.5,
          )
          .from(".hero-eyebrow", { opacity: 0, y: 10, duration: 0.6 }, 0.45)
          // las palabras del titular suben una tras otra desde su máscara
          .from(".hero-word", { yPercent: 110, duration: 0.9, stagger: 0.045, ease: "power4.out" }, 0.6)
          // los pincelazos de las palabras clave se pintan de izquierda a derecha cuando ya subieron
          .from(".hero-brush", { clipPath: "inset(0 100% 0 0)", duration: 0.6, stagger: 0.12, ease: "power2.inOut" }, 1.05)
          .from(".hero-trust", { opacity: 0, x: -10, duration: 0.6 }, 1.3)
          .from(".hero-cta", { opacity: 0, y: 12, duration: 0.7 }, 1.35)
          .from(".hero-scroll", { opacity: 0, duration: 0.8 }, 1.8);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="inicio" ref={root} className="relative p-2 lg:p-3" style={{ height: "var(--frame-h)" }}>
      <div className={`relative h-full overflow-hidden rounded-[22px] ${NAV_STYLE === "notch" ? "[border-top-right-radius:0]" : ""}`}>
        {/* dos fotos que se alternan (6 s cada una, fundido de 1 s); con "reducir movimiento" queda fija la primera */}
        <Photo
          src="/images/hero-workshop.webp"
          alt="Cuatro mujeres sentadas con los ojos cerrados durante una actividad al aire libre"
          priority
          // en móvil la foto se ve a lo alto, mucho más ancha que la pantalla
          sizes="(max-width: 767px) 250vw, 100vw"
          className="absolute inset-0 origin-[50%_45%] motion-safe:animate-[hero-zoom_12s_linear_-1s_infinite] md:origin-[50%_20%] [&_img]:object-[53%_0%] md:[&_img]:object-[50%_0%]"
        />
        <div className="absolute inset-0 overflow-hidden opacity-0 motion-safe:animate-[hero-fade_12s_linear_infinite]">
          <picture className="absolute inset-0 origin-[50%_40%] motion-safe:animate-[hero-zoom_12s_linear_-7s_infinite] md:origin-[50%_100%]">
            <source media="(max-width: 767px)" srcSet={benchMobile.srcSet} sizes={benchMobile.sizes} />
            <img
              {...bench}
              alt="Dos mujeres conversan sentadas en una banca azul entre árboles; una sostiene una tabla con pinza"
              className="absolute inset-0 size-full object-cover object-[50%_0%] md:object-[50%_100%]"
            />
          </picture>
        </div>
        {/* vidrio esmerilado: desenfoca la foto solo detrás del texto y se desvanece hacia los bordes */}
        {/* además de desenfocar, oscurece un poco la foto detrás del titular para que el texto blanco se lea */}
        <div className="absolute inset-0 backdrop-blur-lg backdrop-brightness-[0.78] backdrop-contrast-[0.9] [mask-image:radial-gradient(ellipse_70%_62%_at_12%_84%,#000_22%,transparent_78%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/30 to-transparent" />
        {/* sombra suave desde la esquina del titular para que el texto blanco se lea sobre cualquier fotograma */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_0%_100%,rgba(0,0,0,0.32),transparent_70%)]" />
        <div className="hero-veil absolute inset-0 bg-[#fdfefb]" />

        {NAV_STYLE === "notch" && (
          <>
        {/* muesca con esquinas curvas hacia adentro en la esquina superior derecha: en escritorio lleva el login y,
            por debajo de lg, el botón hamburguesa del Nav cae justo encima */}
        <div className="absolute right-0 top-0 z-10 grid size-14 place-items-center rounded-bl-[20px] bg-[#fdfefb]">
          <button
            aria-label="Iniciar sesión"
            className="hidden size-10 place-items-center rounded-2xl border border-ink/10 bg-white text-ink/60 transition-colors hover:bg-ink/5 lg:grid"
          >
            <LogIn className="size-[18px]" strokeWidth={2} />
          </button>
        </div>
        {/* muesca central tipo isla: queda detrás de los links del menú (centrada igual que ellos); solo desde lg.
            La isla y sus dos esquinas curvas van en un mismo contenedor (una sola posición, sin translate) y las
            esquinas se meten 1px debajo de la isla: así ningún redondeo de subpíxel deja ver una línea de la foto. */}
        <div
          aria-hidden
          className="absolute top-0 z-10 hidden h-[52px] w-[var(--nav-island-w)] lg:block"
          style={{ left: "calc(50% - var(--nav-island-w) / 2)" }}
        >
          <div className="absolute inset-0 rounded-b-[20px] bg-[#fdfefb]" />
          <div
            className="absolute -left-5 top-0 h-5 w-[21px]"
            style={{ background: "radial-gradient(circle at 0 100%, transparent 20px, #fdfefb 20.5px)" }}
          />
          <div
            className="absolute -right-5 top-0 h-5 w-[21px]"
            style={{ background: "radial-gradient(circle at 100% 100%, transparent 20px, #fdfefb 20.5px)" }}
          />
        </div>
        <div
          aria-hidden
          className="absolute right-14 top-0 z-10 size-5"
          style={{ background: "radial-gradient(circle at 0 100%, transparent 20px, #fdfefb 20.5px)" }}
        />
        <div
          aria-hidden
          className="absolute right-0 top-14 z-10 size-5"
          style={{ background: "radial-gradient(circle at 0 100%, transparent 20px, #fdfefb 20.5px)" }}
        />
          </>
        )}

        {/* prueba social abajo a la derecha: equilibra el texto de la izquierda */}
        {/* mismo lenguaje que "Desliza": cápsula de vidrio con borde blanco fino y piezas blancas adentro.
            Calificación y cifra de ejemplo: reemplazar por datos reales antes de publicar. */}
        <div
          className={`hero-trust absolute z-10 border border-white/45 bg-white/15 text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] backdrop-blur-xl ${
            compact ? "left-4 top-[72px] rounded-full p-1" : "bottom-8 right-[92px] w-[318px] rounded-[26px] p-1.5"
          }`}
        >
          {compact ? (
            <div className="flex items-center gap-2.5 rounded-full border border-white/25 bg-white/15 py-1 pl-1 pr-3.5">
              <div className="flex items-center">
                <AnimatedTooltip items={people} size={26} />
              </div>
              <p className="text-[12px] leading-none">
                <span className="font-semibold">+2 mil</span> <span className="text-white/75">personas</span>
              </p>
              <span className="h-3.5 w-px bg-white/30" aria-hidden />
              <p className="flex items-center gap-1 text-[12px] font-semibold leading-none">
                <Star className="size-3 fill-[#f5b72e] text-[#f5b72e]" strokeWidth={1.5} aria-hidden />
                4.9
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-[20px] border border-white/25 bg-white/15 px-3.5 py-3">
                <div className="flex items-center">
                  <AnimatedTooltip items={people} size={30} />
                  <span
                    className="relative z-0 grid size-[30px] place-items-center rounded-full border-2 border-white/40 bg-[#0080a5] text-white"
                    style={{ marginLeft: -9 }}
                  >
                    <Plus className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[20px] font-semibold leading-none tracking-tight">+2.000</p>
                  <p className="mt-1 text-[11px] font-medium leading-tight text-white/75">personas acompañadas</p>
                </div>
              </div>
              <div className="mt-1.5 flex items-center justify-between rounded-full border border-white/25 bg-white/15 py-2 pl-3.5 pr-2">
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-[#f5b72e] text-[#f5b72e]" strokeWidth={1.5} />
                    ))}
                  </div>
                  <span className="text-[13px] font-bold">4.9</span>
                </div>
                <span className="whitespace-nowrap rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-medium text-white">Opiniones de la comunidad</span>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Ir a la siguiente sección"
          onClick={() => scrollTo(scroller?.clientHeight ?? window.innerHeight)}
          className="hero-scroll group absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/40 bg-white/15 py-1.5 pl-1.5 pr-4 text-[12px] text-white shadow-[0_8px_24px_-10px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-300 hover:bg-white/25 xl:flex"
        >
          {/* ratoncito con la rueda que baja */}
          <span className="grid size-8 place-items-center rounded-full bg-white/90 text-ink transition-transform duration-300 group-hover:translate-y-0.5">
            <span className="relative h-[17px] w-[11px] rounded-full border-[1.5px] border-ink/70">
              <span className="absolute left-1/2 top-[3px] h-[4px] w-[1.5px] -translate-x-1/2 rounded-full bg-ink/80 motion-safe:animate-[scroll-dot_1.8s_ease-in-out_infinite]" />
            </span>
          </span>
          <span className="font-medium tracking-wide [text-shadow:0_1px_6px_rgba(0,0,0,0.35)]">Desliza</span>
          <ChevronDown className="-ml-1 size-3.5 opacity-80 transition-transform duration-300 group-hover:translate-y-0.5" />
        </button>

        <div className="absolute bottom-8 left-9 max-w-[820px] max-lg:bottom-7 max-lg:left-5 max-lg:right-5 max-sm:bottom-[88px]">
          {/* etiqueta de vidrio, mismo lenguaje que "Desliza" y la tarjeta de personas */}
          <span className="hero-eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-white shadow-[0_8px_24px_-14px_rgba(0,0,0,0.4)] backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-white" aria-hidden />
            IPS Nueve Lunas · Pereira
          </span>

          <h1 className="text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.12] tracking-[-0.025em] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.25)]">
            {lines.map((tokens, row) => (
              <span key={row} className="block">
                {tokens.map((tok, i) => (
                  <Word key={i} {...tok} id={`hero-brush-${row}-${i}`} />
                ))}
              </span>
            ))}
          </h1>

          <div className="hero-cta mt-7 flex flex-nowrap items-center gap-2 max-[380px]:gap-1.5 sm:gap-3">
            <a
              href="https://wa.me/573013191254"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/45 bg-white/15 pl-4 pr-1.5 text-[12.5px] max-[380px]:gap-1.5 max-[380px]:pl-3 max-[380px]:text-[12px] sm:gap-2.5 sm:pl-5 sm:text-[13px] font-medium text-white shadow-[0_8px_24px_-14px_rgba(0,0,0,0.4)] backdrop-blur-md transition-[scale,background-color] hover:scale-[1.03] hover:bg-white/25"
            >
              Agendar mi cita
              <span className="grid size-8 place-items-center rounded-full bg-white text-[#0080a5] transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </a>
            <Link
              href="/services"
              className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-white/45 bg-white/15 px-4 text-[12.5px] max-[380px]:px-3 max-[380px]:text-[12px] sm:px-5 sm:text-[13px] font-medium text-white shadow-[0_8px_24px_-14px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors hover:bg-white/25"
            >
              Conocer los servicios
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
