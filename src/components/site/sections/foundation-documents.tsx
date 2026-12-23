"use client";

import { useRef } from "react";
import { ArrowUpRight, ChartColumn, FileText, Landmark, ScrollText, type LucideIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";

/** Los PDF viven en /public/documents. Al actualizar uno, cambiar también el año y las páginas. */
const documents: { title: string; text: string; year: string; pages: number; file: string; icon: LucideIcon }[] = [
  {
    title: "Informe de gestión",
    text: "Lo que hicimos durante el año y a quiénes acompañamos.",
    year: "2025",
    pages: 2,
    file: "informe-de-gestion-2025.pdf",
    icon: FileText,
  },
  {
    title: "Estados financieros",
    text: "Situación financiera, resultados, patrimonio y flujo de efectivo.",
    year: "2025",
    pages: 4,
    file: "estados-financieros-2025.pdf",
    icon: ChartColumn,
  },
  {
    title: "Estatutos vigentes",
    text: "Nuestro objeto social y las reglas con las que funciona la fundación.",
    year: "2026",
    pages: 13,
    file: "estatutos-2026.pdf",
    icon: ScrollText,
  },
  {
    title: "Acto administrativo",
    text: "Resolución 06200 de la Gobernación de Risaralda, que aprueba la reforma de los estatutos.",
    year: "2026",
    pages: 8,
    file: "acto-administrativo-2026.pdf",
    icon: Landmark,
  },
];

/** Documentos públicos en una lista limpia: cada fila abre su PDF. */
export function FoundationDocuments() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".fd-head > *", {
          opacity: 0,
          y: 20,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, scroller, start: "top 78%" },
        });
        gsap.from(".fd-row", {
          opacity: 0,
          y: 24,
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: { trigger: ".fd-list", scroller, start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} id="documentos" className="px-6 py-24 md:px-[46px] md:py-32">
      <div className="mx-auto grid max-w-[1300px] gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <header className="fd-head">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Transparencia
          </span>
          <h2 className="mt-4 text-[clamp(32px,3.6vw,50px)] font-semibold leading-[1.05] tracking-[-0.03em]">Documentos de la fundación</h2>
          <p className="mt-3 max-w-[360px] text-[15px] leading-relaxed text-ink/60">
            Información pública para que conozcas cómo trabajamos y cómo usamos los recursos.
          </p>
        </header>

        <ul className="fd-list border-t border-ink/10">
          {documents.map(({ title, text, year, pages, file, icon: Icon }) => (
            <li key={file} className="fd-row border-b border-ink/10">
              <a
                href={`/documents/${file}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} ${year}, abrir PDF en otra pestaña`}
                className="group flex items-center gap-4 py-6 md:gap-6 md:py-7"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e0eff4] text-[#0080a5] transition-colors duration-300 group-hover:bg-[#0080a5] group-hover:text-white">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1 transition-transform duration-300 group-hover:translate-x-1">
                  <span className="block text-[19px] font-medium leading-tight tracking-tight md:text-[23px]">
                    {title} <span className="text-ink/40">{year}</span>
                  </span>
                  <span className="mt-1.5 block max-w-[460px] text-[13.5px] leading-snug text-ink/60">{text}</span>
                  <span className="mt-2 block text-[12px] text-ink/50 md:hidden">PDF · {pages} páginas</span>
                </span>
                <span className="hidden shrink-0 text-[13px] text-ink/50 md:block">PDF · {pages} páginas</span>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 transition-colors duration-300 group-hover:border-[#0080a5] group-hover:text-[#0080a5]">
                  <ArrowUpRight className="size-4" strokeWidth={1.7} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
