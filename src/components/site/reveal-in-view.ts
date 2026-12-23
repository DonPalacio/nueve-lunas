import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Condiciones para `gsap.matchMedia()`: en pantallas chicas no se congela el scroll, cada pieza se anima al aparecer. */
export const MOTION_WIDE = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
export const MOTION_SMALL = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

/** Reproduce una sola vez la animación de un elemento cuando entra en la vista. `build` la arma sobre la línea de tiempo. */
export function revealInView(trigger: Element, scroller: HTMLElement, build: (tl: gsap.core.Timeline) => void, start = "top 86%") {
  const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
  build(tl);
  ScrollTrigger.create({ trigger, scroller, start, once: true, onEnter: () => void tl.play() });
}
