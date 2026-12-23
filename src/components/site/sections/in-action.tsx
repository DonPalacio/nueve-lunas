"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ClipboardList, CircleHelp, Maximize2, Pause, Play, Video, Volume2, VolumeX, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { lockedSequence } from "../locked-sequence";
import { Photo } from "../photo";
import { MOTION_SMALL, MOTION_WIDE, revealInView } from "../reveal-in-view";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

type Item = {
  title: string;
  text: string;
  /** si la tarjeta tiene video: se muestra la vista previa y el archivo solo se descarga al abrir el reproductor */
  video?: { src: string; poster: string; alt: string };
};

// Videos provisionales en las dos primeras tarjetas (son los del hero): reemplazar por los reales antes de publicar.
const items: Item[] = [
  {
    title: "Tu primera sesión:\nqué pasa y qué puedes esperar.",
    text: "Te contamos cómo es el primer encuentro con Nueve Lunas.",
    video: {
      src: "/videos/hero.mp4",
      poster: "/images/therapy-session.webp",
      alt: "Sesión de acompañamiento psicológico en Nueve Lunas",
    },
  },
  {
    title: "Agendar es fácil:\ndel WhatsApp a tu cita.",
    text: "Mira cómo agendas y gestionas tus sesiones paso a paso.",
    video: {
      src: "/videos/hero-mobile.mp4",
      poster: "/images/counseling.webp",
      alt: "Profesional de Nueve Lunas conversando con una persona durante una consulta",
    },
  },
  {
    title: "Esperando a tu bebé:\nasí se vive el curso psicoprofiláctico.",
    text: "Conoce los planes de acompañamiento y cómo reservarlos.",
    video: {
      src: "/videos/prenatal-course.mp4",
      poster: "/images/prenatal-course-poster.webp",
      alt: "Participantes del curso psicoprofiláctico sentados con los ojos cerrados durante un ejercicio",
    },
  },
];

/** Un trazo distinto por tarjeta; se dibuja y se borra en bucle. */
const swirls = [
  "M-10 30 C60 20 140 140 210 230 C250 275 320 280 350 215 L380 330",
  "M-20 235 C30 175 80 120 150 118 C215 115 215 190 205 330",
  "M-30 255 C60 190 170 255 400 150",
];

const playClass = "ia-play relative grid size-9 place-items-center rounded-full bg-white";

function PlayIcon() {
  return (
    <>
      <span aria-hidden className="ia-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#9db6e0]" />
      <Play className="size-3.5" strokeWidth={1.5} />
    </>
  );
}

function PlayBadge() {
  return (
    <span className={playClass}>
      <PlayIcon />
    </span>
  );
}

const glassBtn =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/20";

function formatTime(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

type Mode = "idle" | "preview" | "playing";

/**
 * Tarjeta con video que se reproduce ahí mismo, sin modal:
 * - al pasar el mouse corre una vista previa en silencio;
 * - al darle play suena, se ocultan título y trazo, y aparece una barra de controles de vidrio;
 * - la X (o el final del video) la devuelve a su estado inicial.
 * El <video> solo se monta al pasar el mouse o al reproducir, así que el archivo no se descarga antes.
 */
function VideoCard({ item, swirl }: { item: Item & { video: NonNullable<Item["video"]> }; swirl: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const playing = mode === "playing";

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (mode === "preview") {
      v.muted = true;
      v.loop = true;
      v.play().catch(() => {});
    } else if (mode === "playing") {
      v.loop = false;
      v.muted = muted;
      v.currentTime = 0;
      // si el navegador bloquea el sonido, arranca en silencio y el botón de sonido queda listo para activarlo
      v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }
    // muted se aplica aparte (toggleMute); aquí solo importa el cambio de modo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // en pantalla completa se usan los controles nativos del navegador
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onFs = () => (v.controls = document.fullscreenElement === v);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, [mode]);

  const start = () => {
    setPaused(false);
    setTime(0);
    setMode("playing");
  };
  const close = () => {
    videoRef.current?.pause();
    setMode("idle");
  };
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * duration;
  };

  return (
    <article
      className="ia-card group/card relative h-[304px] overflow-hidden rounded-[22px] bg-ink p-[27px]"
      onMouseEnter={() => mode === "idle" && setMode("preview")}
      onMouseLeave={() => mode === "preview" && setMode("idle")}
    >
      <Photo
        src={item.video.poster}
        alt={item.video.alt}
        sizes="(min-width: 768px) 33vw, 100vw"
        className="absolute inset-0 transition-transform duration-700 group-hover/card:scale-[1.04]"
      />
      {mode !== "idle" && (
        <video
          ref={videoRef}
          src={item.video.src}
          playsInline
          preload="auto"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onEnded={() => playing && setMode("idle")}
          onClick={() => playing && togglePlay()}
          className={`absolute inset-0 size-full object-cover ${playing ? "cursor-pointer" : ""}`}
        />
      )}

      {/* degradado y trazo: se apagan mientras el video suena */}
      <div
        aria-hidden
        className={`absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-panel from-55% to-transparent transition-opacity duration-500 ${playing ? "opacity-0" : ""}`}
      />
      <svg
        viewBox="0 0 352 304"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 size-full text-periwinkle transition-opacity duration-500 ${playing ? "opacity-0" : ""}`}
        fill="none"
      >
        <path className="ia-swirl" d={swirl} stroke="currentColor" strokeWidth="30" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className={`relative flex items-start justify-between transition-opacity duration-300 ${playing ? "pointer-events-none opacity-0" : ""}`}>
        <button type="button" onClick={start} aria-label={`Reproducir video: ${item.title}`} className={`${playClass} cursor-pointer`}>
          <PlayIcon />
        </button>
        <span
          className={`rounded-full border border-white/40 bg-ink/30 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md transition-opacity duration-300 ${
            mode === "preview" ? "opacity-100" : "opacity-0"
          }`}
        >
          Vista previa
        </span>
      </div>

      <div className={`absolute inset-x-[27px] bottom-[26px] transition-opacity duration-300 ${playing ? "pointer-events-none opacity-0" : ""}`}>
        <h3 className="ia-title whitespace-pre-line text-[19px] leading-[1.15] tracking-tight">{item.title}</h3>
        <p className="ia-text mt-3 text-[12.5px] leading-snug text-[#8e928c]">{item.text}</p>
      </div>

      {/* reproduciendo: cerrar arriba y barra de controles de vidrio abajo */}
      {playing && (
        <>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar video"
            className="absolute right-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full border border-white/40 bg-ink/30 text-white backdrop-blur-md transition-colors hover:bg-ink/50"
          >
            <X className="size-4" strokeWidth={1.8} />
          </button>
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-1.5 rounded-full border border-white/35 bg-ink/35 py-1 pl-1 pr-1.5 text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={paused ? "Reproducir" : "Pausar"}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-ink"
            >
              {paused ? <Play className="size-3.5 translate-x-px" strokeWidth={2} /> : <Pause className="size-3.5" strokeWidth={2} />}
            </button>
            <span className="w-9 shrink-0 text-center text-[11px] tabular-nums">{formatTime(time)}</span>
            <div
              role="slider"
              aria-label="Progreso del video"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              tabIndex={0}
              onClick={seek}
              onKeyDown={(e) => {
                const v = videoRef.current;
                if (!v) return;
                if (e.key === "ArrowRight") v.currentTime = Math.min(v.currentTime + 5, duration);
                if (e.key === "ArrowLeft") v.currentTime = Math.max(v.currentTime - 5, 0);
              }}
              className="group/bar relative flex h-6 flex-1 cursor-pointer items-center"
            >
              <span className="h-1 w-full overflow-hidden rounded-full bg-white/30">
                <span className="block h-full rounded-full bg-white" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
              </span>
              <span
                aria-hidden
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/bar:opacity-100"
                style={{ left: `${duration ? (time / duration) * 100 : 0}%` }}
              />
            </div>
            <span className="w-9 shrink-0 text-center text-[11px] tabular-nums text-white/70">{formatTime(duration)}</span>
            <button type="button" onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className={glassBtn}>
              {muted ? <VolumeX className="size-4" strokeWidth={1.8} /> : <Volume2 className="size-4" strokeWidth={1.8} />}
            </button>
            <button
              type="button"
              onClick={() => videoRef.current?.requestFullscreen?.()}
              aria-label="Pantalla completa"
              className={glassBtn}
            >
              <Maximize2 className="size-4" strokeWidth={1.8} />
            </button>
          </div>
        </>
      )}
    </article>
  );
}

export function InAction() {
  const root = useRef<HTMLElement>(null);
  const { scroller, stop, start, glideTo } = useScroller();

  useGSAP(
    () => {
      if (!scroller || !root.current) return;
      const mm = gsap.matchMedia();
      const swirlPaths = gsap.utils.toArray<SVGPathElement>(".ia-swirl");

      // con "reducir movimiento" todo queda visible y los trazos dibujados, sin bloqueo
      mm.add("(prefers-reduced-motion: reduce)", () => {
        swirlPaths.forEach((p) => gsap.set(p, { strokeDasharray: p.getTotalLength(), strokeDashoffset: 0 }));
      });

      mm.add({ wide: MOTION_WIDE, small: MOTION_SMALL }, (ctx) => {
        const small = ctx.conditions?.small;
        const lens = swirlPaths.map((p) => p.getTotalLength());
        const cards = gsap.utils.toArray<HTMLElement>(".ia-card");

        // estado inicial oculto
        gsap.set(".ia-hicon", { scale: 0, rotate: -50 });
        gsap.set(".ia-clip", { scale: 0, rotate: 40, backgroundColor: "#ffffff" });
        gsap.set(".ia-cta", { opacity: 0, x: 24 });
        gsap.set(cards, { opacity: 0, y: 90, scale: 0.94, rotateX: 14, transformPerspective: 900, transformOrigin: "50% 100%" });
        swirlPaths.forEach((p, i) => gsap.set(p, { strokeDasharray: lens[i], strokeDashoffset: lens[i] }));
        gsap.set(".ia-play", { scale: 0 });
        gsap.set(".ia-ring", { opacity: 0 });
        gsap.set(".ia-title, .ia-text", { opacity: 0, y: 18, filter: "blur(6px)" });

        // la tarjeta se levanta como una página que se abre; su trazo azul se dibuja y el contenido llega en cascada
        const addCard = (tl: gsap.core.Timeline, card: HTMLElement, t: number) => {
          const sel = (q: string) => card.querySelector(q);
          tl.to(card, { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 1.1 }, t);
          tl.to(sel(".ia-swirl"), { strokeDashoffset: 0, duration: 1.5, ease: "sine.inOut" }, t + 0.2);
          tl.to(sel(".ia-play"), { scale: 1, duration: 0.7, ease: "back.out(2.6)" }, t + 0.35);
          tl.fromTo(sel(".ia-ring"), { scale: 1, opacity: 0.6 }, { scale: 2, opacity: 0, duration: 0.8, ease: "power2.out", immediateRender: false }, t + 0.35);
          tl.to(sel(".ia-title"), { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 }, t + 0.5);
          tl.to(sel(".ia-text"), { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 }, t + 0.62);
        };

        // ya mostradas, los trazos siguen borrándose y dibujándose en bucle mientras la sección esté a la vista
        const loops: gsap.core.Tween[] = [];
        const loopSwirl = (i: number) => {
          loops.push(
            gsap.to(swirlPaths[i], {
              strokeDashoffset: lens[i],
              duration: 2.6,
              delay: 1 + (small ? 0 : i * 0.35),
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              repeatDelay: 0.8,
              scrollTrigger: { trigger: root.current, scroller, start: "top 85%", toggleActions: "play pause resume pause" },
            }),
          );
        };

        // al pasar el mouse (o enfocar) el botón de reproducir: crece con rebote, se tiñe y repite su anillo
        const offs: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>(".ia-play").forEach((play) => {
          const ring = play.querySelector(".ia-ring");
          const enter = () => {
            gsap.to(play, { scale: 1.18, backgroundColor: "#dbe4f3", duration: 0.45, ease: "back.out(2.6)", overwrite: "auto" });
            gsap.fromTo(ring, { scale: 1, opacity: 0.8 }, { scale: 1.9, opacity: 0, duration: 0.8, ease: "power2.out", overwrite: true });
          };
          const leave = () => gsap.to(play, { scale: 1, backgroundColor: "#ffffff", duration: 0.35, ease: "power2.out", overwrite: "auto" });
          const events = [["mouseenter", enter], ["focus", enter], ["mouseleave", leave], ["blur", leave]] as const;
          events.forEach(([name, fn]) => play.addEventListener(name, fn));
          offs.push(() => events.forEach(([name, fn]) => play.removeEventListener(name, fn)));
        });

        let release: (() => void) | undefined;
        if (small) {
          // en celular las tarjetas van una debajo de otra: cada una se abre cuando aparece, sin congelar el scroll
          revealInView(root.current!.querySelector(".ia-head")!, scroller, (tl) => {
            tl.to(".ia-hicon", { scale: 1, rotate: 0, duration: 0.8, stagger: 0.12, ease: "back.out(2.4)" }, 0);
            tl.to(".ia-clip", { scale: 1, rotate: 0, backgroundColor: "#d9efe0", duration: 0.9, ease: "back.out(2.2)" }, 0.5);
            tl.to(".ia-cta", { opacity: 1, x: 0, duration: 0.9 }, 0.7);
          });
          cards.forEach((card, i) =>
            revealInView(card, scroller, (tl) => {
              addCard(tl, card, 0);
              tl.call(() => loopSwirl(i));
            }),
          );
        } else {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
          tl.to(".ia-hicon", { scale: 1, rotate: 0, duration: 0.8, stagger: 0.12, ease: "back.out(2.4)" }, 0);
          tl.to(".wr-word", { opacity: 1, duration: 0.5, stagger: 0.09, ease: "power2.out" }, 0.2);
          // el icono dentro del título se pinta de menta al girar hasta su lugar
          tl.to(".ia-clip", { scale: 1, rotate: 0, backgroundColor: "#d9efe0", duration: 0.9, ease: "back.out(2.2)" }, 0.9);
          tl.to(".ia-cta", { opacity: 1, x: 0, duration: 0.9 }, 1.1);
          cards.forEach((card, i) => addCard(tl, card, 1.2 + i * 0.4));
          tl.call(() => swirlPaths.forEach((_, i) => loopSwirl(i)));
          release = lockedSequence({ root: root.current!, scroller, tl, stop, start, glideTo });
        }
        return () => {
          release?.();
          offs.forEach((off) => off());
          loops.forEach((l) => l.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} className="overflow-hidden px-[18px] pb-24 pt-12">
      <div className="ia-head flex flex-wrap items-center gap-6 px-1">
        <div className="flex gap-2">
          <span className="ia-hicon grid size-[46px] place-items-center rounded-full bg-periwinkle">
            <Video className="size-[18px]" strokeWidth={1.4} />
          </span>
          <span className="ia-hicon grid size-[46px] place-items-center rounded-full bg-periwinkle">
            <CircleHelp className="size-[18px]" strokeWidth={1.4} />
          </span>
        </div>
        <h2 className="mx-auto flex-1 text-[clamp(30px,3.4vw,44px)] font-normal leading-[1.15] tracking-tight md:ml-[10%] md:max-w-[620px]">
          <WordReveal text="Míralo en acción:" start="top 85%" end="top 60%" />
          <br />
          <WordReveal text="Vive" start="top 80%" end="top 55%" />
          <span className="ia-clip mx-1 inline-grid size-[1.1em] translate-y-[0.1em] place-items-center rounded-full bg-mint">
            <ClipboardList className="size-[45%]" strokeWidth={1.4} />
          </span>{" "}
          <WordReveal text="la diferencia" start="top 75%" end="top 50%" />
        </h2>
        <a href="https://wa.me/573013191254" target="_blank" rel="noopener noreferrer" className="ia-cta inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[12px] text-white">
          Comenzar <ArrowRight className="size-3" />
        </a>
      </div>

      <div className="mt-12 grid gap-[26px] md:grid-cols-3">
        {items.map((it, i) =>
          it.video ? (
            <VideoCard key={it.title} item={{ ...it, video: it.video }} swirl={swirls[i]} />
          ) : (
            <article key={it.title} className="ia-card relative h-[304px] overflow-hidden rounded-[22px] bg-panel p-[27px]">
              <svg viewBox="0 0 352 304" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full text-periwinkle" fill="none">
                <path className="ia-swirl" d={swirls[i]} stroke="currentColor" strokeWidth="30" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="relative flex">
                <PlayBadge />
              </div>
              <div className="absolute inset-x-[27px] bottom-[26px]">
                <h3 className="ia-title whitespace-pre-line text-[19px] leading-[1.15] tracking-tight">{it.title}</h3>
                <p className="ia-text mt-3 text-[12.5px] leading-snug text-[#8e928c]">{it.text}</p>
              </div>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
