"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, LogIn, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { NAV_STYLE } from "./nav-style";
import { useScroller } from "./scroller-context";

const links = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/services" },
  { label: "Conócenos", href: "/about" },
  { label: "Fundación", href: "/foundation" },
  // oculto hasta que haya artículos publicados
  // { label: "Blog", href: "/blog" },
  { label: "Contacto", href: "/contact" },
];

const floating = NAV_STYLE === "floating";
/** islas flotantes: vidrio blanco con borde luminoso y una sombra azulada muy suave */
/**
 * Islas flotantes de vidrio. Sobre la foto del hero son transparentes con borde blanco (como los botones del hero);
 * sobre las secciones claras, vidrio blanco esmerilado.
 */
const islandBase =
  "border backdrop-blur-[22px] backdrop-saturate-[1.6] transition-[background-color,border-color,box-shadow] duration-500";
const glassOnPhoto =
  "border-white/45 bg-white/15 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.45)]";
const glassOnLight =
  "border-white/80 bg-white/65 shadow-[0_14px_34px_-16px_rgba(0,87,122,0.4),inset_0_1px_0_rgba(255,255,255,0.95)]";
const island = (onPhoto: boolean) => `${islandBase} ${onPhoto ? glassOnPhoto : glassOnLight}`;

/** Logo de las islas: blanco sobre la foto del hero y a color al hacer scroll (fundido entre los dos). */
function IslandLogo({ white, className, sizes }: { white: boolean; className: string; sizes: string }) {
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <Image
        src="/images/logo-blanco-recortado.webp"
        alt="Nueve Lunas"
        width={1920}
        height={436}
        priority
        sizes={sizes}
        className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${white ? "opacity-100" : "opacity-0"}`}
      />
      <Image
        src="/images/logo-full.webp"
        alt=""
        aria-hidden
        width={1920}
        height={436}
        priority
        sizes={sizes}
        className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${white ? "opacity-0" : "opacity-100"}`}
      />
    </span>
  );
}

/** Enlaces de la isla central: la página actual queda marcada con una píldora de vidrio fija y un punto. */
function FloatingLinks({ pathname, onPhoto }: { pathname: string; onPhoto: boolean }) {
  return (
    <ul className="flex h-full items-center">
      {links.map((l) => {
        const active = l.href === pathname;
        return (
          <li key={l.label}>
            <Link
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-[46px] items-center gap-2 whitespace-nowrap rounded-[15px] border px-3.5 text-[14px] font-medium transition-colors duration-300 ${
                active
                  ? onPhoto
                    ? "border-white/40 bg-white/25 text-white"
                    : "border-ink/[0.07] bg-white text-ink shadow-[0_4px_14px_-6px_rgba(0,87,122,0.3)]"
                  : onPhoto
                    ? "border-transparent text-white/80 hover:text-white"
                    : "border-transparent text-ink/60 hover:text-ink"
              }`}
            >
              {active && <span aria-hidden className={`size-1.5 rounded-full ${onPhoto ? "bg-white" : "bg-[#0080a5]"}`} />}
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Nav() {
  const root = useRef<HTMLElement>(null);
  const { scroller, stop, start } = useScroller();
  const pathname = usePathname();
  // sobre la foto del hero se ve el logo blanco; al pasar a las secciones claras, el de colores
  const [overHero, setOverHero] = useState(true);
  // menú hamburguesa (pantallas por debajo de lg)
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!scroller) return;
    // solo la portada tiene foto detrás; en las demás páginas siempre va el logo de colores
    const update = () => setOverHero(pathname === "/" && scroller.scrollTop < scroller.clientHeight - 90);
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [scroller, pathname]);

  // con el menú abierto la página no se desplaza, y Escape lo cierra
  useEffect(() => {
    if (!open) return;
    stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, stop, start]);

  // la isla blanca del hero toma el ancho real de los enlaces (cambia con la fuente, el zoom o el tamaño de letra)
  const linksRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = linksRef.current;
    if (!ul) return;
    const html = document.documentElement;
    const ro = new ResizeObserver(() => {
      if (ul.offsetWidth) html.style.setProperty("--nav-island-w", `${Math.ceil(ul.offsetWidth / 2) * 2 + 64}px`);
    });
    ro.observe(ul);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      gsap.from(".nav-item", {
        opacity: 0,
        y: -10,
        duration: 0.8,
        stagger: 0.07,
        delay: 0.6,
        ease: "power3.out",
      });
    },
    { scope: root },
  );

  const close = () => setOpen(false);
  // con el menú abierto el logo va siempre en colores, sobre el fondo claro
  const whiteLogo = overHero && !open;

  return (
    <nav
      ref={root}
      className="pointer-events-none absolute inset-x-0 top-0 z-50 flex h-[112px] items-start px-6 pt-[18px] text-[15px] text-ink lg:px-[46px] lg:pt-[26px]"
    >
      {/* fondo del menú móvil: oscurece la página y se cierra al tocarlo */}
      <div
        aria-hidden
        onClick={close}
        className={`absolute inset-x-0 top-0 h-[var(--frame-h)] bg-ink/25 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "opacity-0"
        }`}
      />

      {floating && (
        <>
          {/* escritorio: una sola isla de vidrio centrada con el logo, los enlaces y la cita */}
          <div
            className={`nav-item pointer-events-auto absolute left-1/2 top-[16px] hidden h-[60px] -translate-x-1/2 items-center gap-1 rounded-[22px] p-[7px] lg:flex ${island(whiteLogo)}`}
          >
            <Link
              href="/"
              aria-label="Nueve Lunas — inicio"
              className={`flex h-full items-center rounded-[15px] px-4 transition-[background-color,scale] duration-500 hover:scale-[1.02] ${whiteLogo ? "bg-transparent" : "bg-white"}`}
            >
              <IslandLogo white={whiteLogo} className="h-[30px] w-[132px]" sizes="132px" />
            </Link>
            <span aria-hidden className={`mx-2 h-6 w-px transition-colors ${whiteLogo ? "bg-white/30" : "bg-ink/10"}`} />
            <FloatingLinks pathname={pathname} onPhoto={whiteLogo} />
            <span aria-hidden className={`mx-2 h-6 w-px transition-colors ${whiteLogo ? "bg-white/30" : "bg-ink/10"}`} />
            <button
              type="button"
              aria-label="Iniciar sesión"
              className={`grid size-[46px] place-items-center rounded-[15px] transition-colors ${whiteLogo ? "text-white hover:bg-white/20" : "text-ink/60 hover:bg-[#e0eff4] hover:text-[#0080a5]"}`}
            >
              <LogIn className="size-[18px]" />
            </button>
            <a
              href="https://wa.me/573013191254"
              target="_blank"
              rel="noopener noreferrer"
              className="group/go flex h-full shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[15px] bg-[#0080a5] pl-4 pr-1.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#00577a]"
            >
              Agendar cita
              <span className="grid size-8 place-items-center rounded-[10px] bg-white text-[#0080a5] transition-transform duration-300 group-hover/go:translate-x-0.5">
                <ArrowRight className="size-3.5" />
              </span>
            </a>
          </div>

          {/* móvil: logo en su propia isla blanca */}
          <Link
            href="/"
            onClick={close}
            aria-label="Nueve Lunas — inicio"
            className={`nav-item pointer-events-auto absolute left-4 top-[14px] flex h-12 items-center rounded-[18px] px-4 lg:hidden ${island(whiteLogo)}`}
          >
            <IslandLogo white={whiteLogo} className="h-[26px] w-[115px]" sizes="115px" />
          </Link>
        </>
      )}

      <Link
        href="/"
        onClick={close}
        aria-label="Nueve Lunas — inicio"
        className={`${floating ? "hidden" : "block"} nav-item pointer-events-auto relative -ml-1 h-9 w-[160px] transition-transform hover:scale-[1.03] lg:mt-1 lg:h-[44px] lg:w-[194px]`}
      >
        <Image
          src="/images/logo-blanco-recortado.webp"
          alt="Nueve Lunas"
          width={1920}
          height={436}
          priority
          className={`absolute inset-0 h-full w-full object-contain object-left drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)] transition-opacity duration-500 ${whiteLogo ? "opacity-100" : "opacity-0"}`}
        />
        <Image
          src="/images/logo-full.webp"
          alt=""
          aria-hidden
          width={1920}
          height={436}
          className={`absolute inset-0 h-full w-full object-contain object-left transition-opacity duration-500 ${whiteLogo ? "opacity-0" : "opacity-100"}`}
        />
      </Link>

      <ul
        ref={linksRef}
        className={`absolute left-1/2 top-[27px] hidden -translate-x-1/2 gap-7 whitespace-nowrap ${floating ? "" : "lg:flex"}`}
      >
        {links.map((l) => (
          <li key={l.label} className="nav-item pointer-events-auto relative">
            {pathname === l.href && (
              <span className="absolute -left-2.5 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-[#826fa0]" />
            )}
            <Link href={l.href} className="transition-opacity hover:opacity-60">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* en la portada el login de escritorio vive en la muesca del hero */}
      {!floating && pathname !== "/" && (
        <button
          aria-label="Iniciar sesión"
          className="nav-item pointer-events-auto absolute right-[22px] top-[31px] hidden size-[38px] place-items-center rounded-full bg-white shadow-sm lg:grid"
        >
          <LogIn className="size-4" />
        </button>
      )}

      {/* botón hamburguesa: en la portada cae justo dentro de la muesca del hero */}
      <button
        type="button"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className={`nav-item pointer-events-auto absolute grid place-items-center bg-white text-ink/70 transition-colors hover:bg-panel lg:hidden ${
          floating
            ? `right-4 top-[14px] size-12 rounded-[18px] ${island(whiteLogo)} ${whiteLogo ? "text-white" : ""}`
            : "right-4 top-4 size-10 rounded-2xl border border-ink/10 shadow-sm"
        }`}
      >
        <Menu className={`absolute size-[18px] transition-all duration-300 ${open ? "rotate-90 scale-50 opacity-0" : ""}`} />
        <X className={`absolute size-[18px] transition-all duration-300 ${open ? "" : "-rotate-90 scale-50 opacity-0"}`} />
      </button>

      {/* panel del menú móvil */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`absolute inset-x-2 ${floating ? "top-[76px]" : "top-[68px]"} rounded-[22px] bg-white p-3 shadow-[0_24px_60px_-24px_rgba(30,40,30,0.45)] transition-[opacity,transform] duration-300 ease-out lg:hidden ${
          open ? "pointer-events-auto translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
        }`}
      >
        <ul className="flex flex-col">
          {links.map((l, i) => {
            const active = pathname === l.href;
            return (
              <li
                key={l.label}
                className="transition-[opacity,transform] duration-500 ease-out"
                style={{
                  transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(-6px)",
                }}
              >
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-[22px] font-medium tracking-tight transition-colors ${
                    active ? "bg-panel" : "hover:bg-panel"
                  }`}
                >
                  {l.label}
                  {active ? (
                    <span className="size-2 rounded-full bg-[#826fa0]" />
                  ) : (
                    <ArrowRight className="size-4 text-ink/30" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 flex gap-2 border-t border-ink/10 px-1 pt-3">
          <a
            href="https://wa.me/573013191254"
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 py-3 text-[13px] text-white"
          >
            Agendar por WhatsApp <ArrowRight className="size-3.5" />
          </a>
          <button
            type="button"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 px-4 py-3 text-[13px] text-ink"
          >
            <LogIn className="size-3.5" /> Ingresar
          </button>
        </div>
      </div>
    </nav>
  );
}
