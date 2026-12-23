"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "./scroller-context";

const WHATSAPP = "https://wa.me/573013191254";
const ADDRESS = "Carrera 16 #8-26, Los Alpes · Pereira";
const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=Carrera+16+%238-26+Los+Alpes+Pereira+Risaralda";

const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Navegación",
    links: [
      { label: "Inicio", href: "/" },
      { label: "Servicios", href: "/services" },
      { label: "Conócenos", href: "/about" },
      { label: "Nuestro equipo", href: "/about#equipo" },
      { label: "Fundación", href: "/foundation" },
      // oculto hasta que haya artículos publicados
      // { label: "Blog", href: "/blog" },
      { label: "Contacto", href: "/contact" },
    ],
  },
  // solo las redes confirmadas; agregar Facebook, TikTok o YouTube cuando la fundación pase los enlaces
  { title: "Redes", links: [{ label: "Instagram", href: "https://www.instagram.com/nuevelunas.salud/", external: true }] },
  {
    title: "Recursos",
    links: [
      { label: "Preguntas frecuentes", href: "/services" },
      { label: "Galería", href: "/services#galeria" },
      { label: "Términos de uso", href: "/terms" },
      { label: "Política de privacidad", href: "/privacy" },
    ],
  },
];

const phrase = "LA EVOLUCIÓN DEL CUIDADO EMOCIONAL — ";

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      // Marquesina infinita: dos copias del texto, se desplaza media pista.
      gsap.to(".ft-marquee", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
      gsap.from(".ft-col", {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, scroller, start: "top 70%" },
      });
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <footer ref={root} className="px-[18px] pb-[18px]">
      <div className="relative overflow-hidden rounded-[22px] bg-periwinkle px-12 pb-9 pt-[72px]" style={{ minHeight: 608 }}>
        <div className="-mx-12 overflow-hidden">
          <div className="ft-marquee flex w-max whitespace-nowrap text-[clamp(90px,12vw,165px)] font-semibold leading-none tracking-tight text-white">
            <span>{phrase}</span>
            <span>{phrase}</span>
          </div>
        </div>

        <div className="mt-24 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.5fr]">
          {columns.map((c, i) => (
            <div key={c.title} className={`ft-col ${i === 0 ? "" : ""}`}>
              <h3 className="mb-5 text-[16px]">{c.title}</h3>
              <ul className="space-y-2.5 text-[13px]">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-60">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="transition-opacity hover:opacity-60">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="ft-col">
            <h3 className="mb-5 text-[16px]">Visítanos</h3>
            <ul className="space-y-3 text-[13px]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-px size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-60">
                  {ADDRESS}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                <a href="tel:+573013191254" className="transition-opacity hover:opacity-60">
                  +57 301 319 1254
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="group/ft inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-1.5 pl-4 pr-1.5 text-[13px]"
              >
                Agendar cita
                <span className="grid size-7 place-items-center rounded-full bg-[#0080a5] text-white transition-transform duration-300 group-hover/ft:translate-x-0.5">
                  <ArrowRight className="size-3.5" />
                </span>
              </a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-[38px] place-items-center rounded-full bg-white">
                <MessageCircle className="size-4" strokeWidth={1.4} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-24 flex items-end justify-between text-[13px]">
          <span>© IPS Nueve Lunas · Pereira</span>
          <a
            href="mailto:infonuevelunaspereira@gmail.com"
            aria-label="Enviar correo"
            className="grid size-[82px] place-items-center rounded-full bg-[#151515] text-white transition-transform hover:scale-105"
          >
            <Mail className="size-4" />
          </a>
          <span>Desde 2012</span>
        </div>
      </div>
    </footer>
  );
}
