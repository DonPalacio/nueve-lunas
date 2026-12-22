/** Trazos de pincel irregulares (no son rectángulos) con degradados pastel distintos. */
const brushes = [
  {
    d: "M8 14 C26 4 58 9 96 6 C138 3 190 7 228 12 C238 18 236 30 231 38 C236 46 230 54 218 57 C170 61 120 55 82 59 C48 62 20 58 9 50 C2 42 5 34 9 28 C4 22 4 18 8 14Z",
    stops: ["#bfe3f5", "#d6d2f4", "#f6d3e6"],
  },
  {
    d: "M5 20 C20 8 48 7 80 9 C124 11 170 3 214 8 C232 10 239 22 235 32 C233 42 238 50 226 55 C190 63 140 56 100 58 C62 60 30 62 14 54 C4 46 9 38 5 30 C3 26 4 23 5 20Z",
    stops: ["#cdeeb8", "#f4efb4", "#bfe9d9"],
  },
  {
    d: "M10 10 C40 3 84 8 118 5 C160 2 200 9 226 13 C236 22 232 31 236 40 C232 50 220 56 200 58 C158 62 118 54 80 58 C44 62 18 56 8 47 C1 38 8 30 4 22 C3 16 6 12 10 10Z",
    stops: ["#fbd5bd", "#f8cadf", "#dccdf5"],
  },
] as const;

export type BrushVariant = 0 | 1 | 2;

/**
 * Pincelazo del tamaño de la palabra (sin desbordarse). Va dentro de un contenedor `relative` con la
 * palabra encima. `className` lleva la clase que anima cada sección (se pinta con clip-path de izquierda a derecha).
 */
export function Brush({ variant, id, className = "" }: { variant: BrushVariant; id: string; className?: string }) {
  const b = brushes[variant];
  return (
    <svg
      viewBox="0 0 240 64"
      preserveAspectRatio="none"
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-[0.12em] h-[calc(100%-0.14em)] w-full opacity-95 ${className}`}
      style={{ clipPath: "inset(0 0% 0 0)" }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor={b.stops[0]} />
          <stop offset="0.5" stopColor={b.stops[1]} />
          <stop offset="1" stopColor={b.stops[2]} />
        </linearGradient>
      </defs>
      <path d={b.d} fill={`url(#${id})`} />
      {/* vetas de pincel seco para que no se vea como un bloque plano */}
      <g stroke="#fff" strokeLinecap="round" fill="none" opacity="0.4">
        <path d="M14 22 C60 14 120 27 224 19" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d="M18 44 C70 38 140 51 220 41" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
