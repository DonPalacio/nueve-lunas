"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, ArrowRight, ChevronDown, Maximize2, Play, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Brush } from "../brush";
import { useScroller } from "../scroller-context";
import { GlassVideoPlayer } from "../video-player";

type Category = "maternidad" | "personas" | "empresas" | "talleres" | "comunidad";

type GalleryPhoto = {
  /** foto; en los videos es la imagen de portada */
  src: string;
  /** si es un video: archivo en /public/videos (solo se descarga al verse en pantalla) */
  video?: string;
  alt: string;
  /** tamaño real de la imagen, para que el collage respete su proporción */
  width: number;
  height: number;
  /** filtros en los que aparece la foto (puede estar en varios) */
  categories: Category[];
};

const filters: { id: Category | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "maternidad", label: "Maternidad" },
  { id: "personas", label: "Personas" },
  { id: "empresas", label: "Empresas" },
  { id: "talleres", label: "Talleres" },
  { id: "comunidad", label: "Comunidad" },
];

// Para agregar una foto: ponla en /public/images y añade una línea aquí con sus categorías.
// Para un video: añade `video` con la ruta del archivo y usa en `src` una foto de portada (con su tamaño).
// Los videos de "hero" son provisionales: reemplazar por videos reales de la fundación.
const photos: GalleryPhoto[] = [
  { src: "/images/maternity-course-faces.webp", alt: "Madres sonriendo en el curso de maternidad", width: 852, height: 420, categories: ["maternidad"] },
  { src: "/images/team/group.webp", alt: "Equipo de Nueve Lunas", width: 1600, height: 1200, categories: ["comunidad"] },
  { src: "/images/therapy-session.webp", alt: "Sesión de terapia individual", width: 2000, height: 1125, categories: ["personas"] },
  { src: "/images/workshop-writing-note.webp", alt: "Persona escribiendo durante un taller", width: 1167, height: 2048, categories: ["talleres", "personas"] },
  { src: "/images/company-team-workshop.webp", alt: "Taller con el equipo de una empresa", width: 960, height: 720, categories: ["empresas", "talleres"] },
  { src: "/images/prenatal-course-poster.webp", video: "/videos/prenatal-course.mp4", alt: "Curso psicoprofiláctico para gestantes", width: 1080, height: 720, categories: ["maternidad", "talleres"] },
  { src: "/images/stacking-hands.webp", alt: "Manos unidas en señal de equipo", width: 2000, height: 1333, categories: ["comunidad", "empresas"] },
  { src: "/images/person-chair.webp", alt: "Persona en consulta", width: 2000, height: 2996, categories: ["personas"] },
  { src: "/images/workshop-blindfold-listening.webp", alt: "Ejercicio de escucha con los ojos vendados", width: 2048, height: 1365, categories: ["talleres", "empresas"] },
  { src: "/images/hero.webp", video: "/videos/hero.mp4", alt: "Acompañamiento en Nueve Lunas", width: 2000, height: 1125, categories: ["personas", "comunidad"] },
  { src: "/images/outreach-route-guidance.webp", alt: "Orientación a una persona en la calle", width: 2000, height: 1334, categories: ["comunidad"] },
  { src: "/images/hero-workshop.webp", alt: "Taller grupal al aire libre", width: 3600, height: 2400, categories: ["empresas", "talleres", "comunidad"] },
  { src: "/images/therapist-office.webp", alt: "Psicóloga en su consultorio", width: 2000, height: 1125, categories: ["personas"] },
  { src: "/images/outdoor-booth.webp", alt: "Punto de atención en un evento comunitario", width: 2000, height: 3000, categories: ["comunidad"] },
  { src: "/images/counseling.webp", video: "/videos/hero-mobile.mp4", alt: "Consulta con una profesional de Nueve Lunas", width: 2000, height: 1125, categories: ["personas"] },
  { src: "/images/group-couch.webp", alt: "Encuentro grupal en la sala", width: 2000, height: 1336, categories: ["talleres", "comunidad"] },
  { src: "/images/therapy-talk.webp", alt: "Conversación en sesión", width: 2000, height: 1125, categories: ["personas"] },
  { src: "/images/cta-team-group.webp", alt: "Grupo de trabajo reunido", width: 2560, height: 1706, categories: ["empresas", "comunidad"] },
];

/** Filas que se muestran al inicio y cuántas se suman con cada "Ver más". */
const ROWS_STEP = 5;

/** Columnas del collage según el ancho de pantalla (igual que las clases grid-cols de abajo). */
function useBreakpointCols() {
  return useSyncExternalStore(
    (onChange) => {
      const queries = [matchMedia("(min-width: 768px)"), matchMedia("(min-width: 1280px)")];
      queries.forEach((q) => q.addEventListener("change", onChange));
      return () => queries.forEach((q) => q.removeEventListener("change", onChange));
    },
    () => (matchMedia("(min-width: 1280px)").matches ? 4 : matchMedia("(min-width: 768px)").matches ? 3 : 2),
    () => 4,
  );
}

/** Celdas que ocupa cada foto: las verticales dos filas, las muy anchas dos columnas. */
function spanOf(p: GalleryPhoto, few: boolean) {
  const ratio = p.width / p.height;
  if (ratio < 0.85) return { cls: "row-span-2", cells: 2 };
  if (ratio > 1.7 && !few) return { cls: "col-span-2", cells: 2 };
  return { cls: "", cells: 1 };
}

/**
 * Una pieza del collage. Las fotos muestran un icono de ampliar al pasar el mouse;
 * los videos corren una vista previa en silencio y en bucle mientras están en pantalla
 * (el archivo solo se descarga cuando la tarjeta se acerca a la vista).
 * Cualquiera de las dos abre la vista grande al tocarla.
 */
function GalleryTile({ p, className, onOpen }: { p: GalleryPhoto; className: string; onOpen: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!p.video || !ref.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [p.video]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);

  return (
    <li ref={ref} className={`gl-item group relative overflow-hidden rounded-[16px] bg-[#e9f2f5] md:rounded-[22px] ${className}`}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={p.video ? `Ver video: ${p.alt}` : `Ver foto: ${p.alt}`}
        className="absolute inset-0 cursor-pointer"
      >
        {/* carga perezosa: la foto se descarga al acercarse a la pantalla y aparece con un fundido */}
        <Image
          src={p.src}
          alt={p.alt}
          fill
          loading="lazy"
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          onLoad={(e) => e.currentTarget.setAttribute("data-loaded", "")}
          className="object-cover opacity-0 transition-[opacity,scale] duration-700 ease-out data-[loaded]:opacity-100 group-hover:scale-[1.04]"
        />
        {p.video && inView && (
          <video
            ref={videoRef}
            src={p.video}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            className="absolute inset-0 size-full object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}

        {p.video ? (
          <>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
            <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-ink/30 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              Vista previa
            </span>
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/15 py-1 pl-1 pr-3.5 text-[12px] font-medium text-white backdrop-blur-md transition-colors group-hover:bg-white/25">
              <span className="grid size-7 place-items-center rounded-full bg-white text-ink">
                <Play className="size-3 translate-x-px" strokeWidth={2} />
              </span>
              Ver completo
            </span>
          </>
        ) : (
          <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-white/45 bg-white/15 text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 className="size-4" strokeWidth={1.8} />
          </span>
        )}
      </button>
    </li>
  );
}

/** Vista grande: foto o video completo, con anterior/siguiente y teclas de flecha. */
function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: GalleryPhoto[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  // se recuerda el último elemento para que no desaparezca durante la animación de cierre
  const [last, setLast] = useState<number>(0);
  if (index !== null && index !== last) setLast(index);
  const p = items[index ?? last];
  const go = (dir: 1 | -1) => onIndex(((index ?? last) + dir + items.length) % items.length);

  return (
    <Dialog.Root open={index !== null} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#0b1418]/85 backdrop-blur-md transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          data-lenis-prevent
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-3 outline-none transition-[opacity,scale] duration-300 ease-out data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 md:p-8"
        >
          <Dialog.Title className="sr-only">{p?.alt}</Dialog.Title>

          {/* tocar fuera de la imagen cierra */}
          <div aria-hidden className="absolute inset-0" onClick={onClose} />

          {p && (
            <div key={p.src} className="relative flex min-h-0 w-full flex-1 items-center justify-center">
              {p.video ? (
                <GlassVideoPlayer
                  src={p.video}
                  poster={p.src}
                  className="max-h-full overflow-hidden rounded-[18px] md:rounded-[24px]"
                  videoClassName="max-h-[calc(100dvh-140px)] w-auto max-w-full object-contain"
                />
              ) : (
                <Image
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="90vw"
                  className="relative max-h-[calc(100dvh-140px)] w-auto max-w-full rounded-[18px] object-contain md:rounded-[24px]"
                />
              )}
            </div>
          )}

          {/* pie: anterior, descripción y contador, siguiente */}
          <div className="relative flex w-full max-w-[720px] items-center justify-between gap-3 text-white">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Anterior"
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div className="min-w-0 text-center">
              <p className="truncate text-[14px] font-medium">{p?.alt}</p>
              <p className="mt-0.5 text-[12px] tabular-nums text-white/55">
                {(index ?? last) + 1} / {items.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Siguiente"
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>

          <Dialog.Close
            aria-label="Cerrar"
            className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 md:right-6 md:top-6"
          >
            <X className="size-5" strokeWidth={1.8} />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();
  const [filter, setFilter] = useState<Category | "todos">("todos");
  const [rows, setRows] = useState(ROWS_STEP);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const breakpointCols = useBreakpointCols();

  const visible = photos.filter((p) => filter === "todos" || p.categories.includes(filter));
  const few = visible.length <= 2;
  // con pocas fotos se usan menos columnas y el collage se centra, para que no quede un hueco a la derecha
  const layout = few
    ? "grid-cols-2 max-w-[880px]"
    : visible.length <= 5
      ? "grid-cols-2 md:grid-cols-3 max-w-[1100px]"
      : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
  const cols = few ? 2 : visible.length <= 5 ? Math.min(breakpointCols, 3) : breakpointCols;

  // solo se pintan las fotos que caben en las filas visibles; el resto llega con "Ver más"
  const capacity = rows * cols;
  let used = 0;
  const shown: { p: GalleryPhoto; cls: string }[] = [];
  for (const p of visible) {
    const { cls, cells } = spanOf(p, few);
    if (used + cells > capacity) break;
    used += cells;
    shown.push({ p, cls });
  }
  const hasMore = shown.length < visible.length;

  // entrada de la sección al hacer scroll
  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 75%" };
        gsap.from(".gl-head > *", { opacity: 0, y: 20, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  // las fotos nuevas (al cambiar de filtro o con "Ver más") aparecen escalonadas
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>(".gl-item:not([data-in])");
      items.forEach((el) => el.setAttribute("data-in", ""));
      if (!items.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        items,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" },
      );
    },
    { scope: root, dependencies: [filter, rows] },
  );

  return (
    <section ref={root} id="galeria" className="w-full px-[18px] pb-24 pt-8">
      <div className="mx-auto max-w-[1400px] px-4">
        <header className="gl-head flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Momentos
          </span>
          <h2 className="mt-5 text-[clamp(30px,4.4vw,56px)] font-medium leading-[1.1] tracking-tight">
            <span className="relative inline-block whitespace-nowrap px-[0.12em]">
              <Brush variant={0} id="gl-brush" className="pt-brush" />
              <span className="relative">Galería</span>
            </span>
          </h2>
          <p className="mt-4 max-w-[480px] text-[15px] leading-snug text-[#6f736d]">
            Momentos de nuestros cursos, talleres, consultas y encuentros con la comunidad.
          </p>

          {/* filtros por tipo */}
          <div className="no-scrollbar mt-8 max-w-full overflow-x-auto">
            <div role="tablist" aria-label="Filtrar galería" className="flex w-max gap-1 rounded-[18px] border border-ink/[0.08] bg-white p-1.5">
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFilter(f.id);
                      setRows(ROWS_STEP);
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-[13px] px-4 py-2.5 text-[14px] font-medium transition-colors duration-300 sm:px-5 ${
                      active ? "bg-ink text-white" : "text-ink/55 hover:text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* collage: cuadrícula donde las fotos verticales ocupan dos filas y las muy anchas dos columnas */}
        <ul
          key={filter}
          className={`mx-auto mt-12 grid grid-flow-dense auto-rows-[150px] gap-3 sm:auto-rows-[190px] md:gap-4 lg:auto-rows-[220px] ${layout}`}
        >
          {shown.map(({ p, cls }, i) => (
            <GalleryTile key={p.src} p={p} className={cls} onOpen={() => setOpenIndex(i)} />
          ))}
        </ul>

        <Lightbox items={shown.map((s) => s.p)} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setRows((r) => r + ROWS_STEP)}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-ink/10 bg-white py-1.5 pl-5 pr-1.5 text-[14px] font-medium transition-colors hover:border-[#0080a5]"
            >
              Ver más fotos
              <span className="grid size-8 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5] transition-transform duration-300 group-hover:translate-y-0.5">
                <ChevronDown className="size-4" />
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
