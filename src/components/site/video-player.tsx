"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";

const glassBtn =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/20";

function formatTime(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

type Props = {
  src: string;
  poster?: string;
  className?: string;
  /** clase del <video> (por defecto se ajusta sin recortar) */
  videoClassName?: string;
};

/**
 * Video con la barra de controles de vidrio del sitio (la misma de "Míralo en acción"):
 * reproducir/pausar, tiempo, barra de avance, sonido y pantalla completa.
 * Arranca solo con sonido; si el navegador lo bloquea, sigue en silencio.
 */
export function GlassVideoPlayer({ src, poster, className = "", videoClassName = "size-full object-contain" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(() => setPaused(true));
    });
  }, [src]);

  // en pantalla completa se usan los controles nativos del navegador
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onFs = () => (v.controls = document.fullscreenElement === v);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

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
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className={`relative ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onClick={togglePlay}
        className={`cursor-pointer ${videoClassName}`}
      />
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
            // las flechas mueven el video y no pasan a la galería
            if (e.key === "ArrowRight") v.currentTime = Math.min(v.currentTime + 5, duration);
            else if (e.key === "ArrowLeft") v.currentTime = Math.max(v.currentTime - 5, 0);
            else return;
            e.stopPropagation();
          }}
          className="group/bar relative flex h-6 flex-1 cursor-pointer items-center"
        >
          <span className="h-1 w-full overflow-hidden rounded-full bg-white/30">
            <span className="block h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
          </span>
          <span
            aria-hidden
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/bar:opacity-100"
            style={{ left: `${pct}%` }}
          />
        </div>
        <span className="w-9 shrink-0 text-center text-[11px] tabular-nums text-white/70">{formatTime(duration)}</span>
        <button type="button" onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className={glassBtn}>
          {muted ? <VolumeX className="size-4" strokeWidth={1.8} /> : <Volume2 className="size-4" strokeWidth={1.8} />}
        </button>
        <button type="button" onClick={() => videoRef.current?.requestFullscreen?.()} aria-label="Pantalla completa" className={glassBtn}>
          <Maximize2 className="size-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
