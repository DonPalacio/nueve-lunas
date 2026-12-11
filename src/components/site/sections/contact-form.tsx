"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Clock, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroller } from "../scroller-context";
import { WordReveal } from "../word-reveal";

const services = ["Terapia individual", "Terapia familiar", "Talleres de pareja", "Empresas", "Otro"];

const info = [
  { icon: Phone, label: "+52 55 1234 5678", href: "tel:+525512345678" },
  { icon: Mail, label: "hola@nuevelunas.org", href: "mailto:hola@nuevelunas.org" },
  { icon: MapPin, label: "Av. Reforma 245, Ciudad de México", href: undefined },
  { icon: Clock, label: "Lunes a sábado, 8:00 a 19:00", href: undefined },
];

type Status = "idle" | "sending" | "sent";

export function ContactForm() {
  const root = useRef<HTMLElement>(null);
  const { scroller } = useScroller();
  const [service, setService] = useState(services[0]);
  const [status, setStatus] = useState<Status>("idle");

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 78%" };
        gsap.from(".cf-head > *", { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: st });
        gsap.from(".cf-field", { opacity: 0, y: 26, duration: 0.8, stagger: 0.08, delay: 0.15, ease: "power3.out", scrollTrigger: st });
        gsap.from(".cf-info-in", { opacity: 0, x: 24, duration: 0.8, stagger: 0.09, delay: 0.25, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  // Envío de ejemplo: no hay backend todavía. Conectar a un endpoint real
  // (o a un servicio de formularios) antes de publicar.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    window.setTimeout(() => setStatus("sent"), 900);
  };

  return (
    <section ref={root} className="px-[18px] py-24">
      <div className="mx-auto max-w-[1180px]">
        <header className="cf-head mx-auto flex max-w-[640px] flex-col items-center px-4 text-center">
          <span className="rounded-full bg-butter px-4 py-1.5 text-[12px]">Escríbenos</span>
          <h2 className="mt-5 text-[clamp(28px,3.6vw,48px)] font-medium leading-[1.08] tracking-tight">
            <WordReveal text="Cuéntanos tu caso" start="top 85%" end="top 50%" />
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-snug text-[#6f736d]">
            Entre más nos cuentes, más rápido podremos acompañarte. No hay preguntas incómodas.
          </p>
        </header>

        <div className="mt-14 grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <form onSubmit={onSubmit} className="cf-field rounded-[22px] bg-white p-7 md:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[13px] text-ink/60">
                Nombre completo
                <input
                  required
                  name="name"
                  autoComplete="name"
                  className="rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-[14px] text-ink outline-none transition-shadow focus:ring-2 focus:ring-[#9db6e0]"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[13px] text-ink/60">
                Correo electrónico
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  className="rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-[14px] text-ink outline-none transition-shadow focus:ring-2 focus:ring-[#9db6e0]"
                />
              </label>
            </div>

            <label className="mt-5 flex flex-col gap-1.5 text-[13px] text-ink/60">
              Teléfono <span className="text-ink/35">(opcional)</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                className="rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-[14px] text-ink outline-none transition-shadow focus:ring-2 focus:ring-[#9db6e0]"
              />
            </label>

            <div className="mt-5">
              <span className="text-[13px] text-ink/60">Servicio de interés</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {services.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={service === s}
                    onClick={() => setService(s)}
                    className={`rounded-full px-4 py-2 text-[13px] transition-colors ${
                      service === s ? "bg-ink text-white" : "border border-ink/10 bg-white text-ink/70 hover:bg-panel"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <label className="mt-5 flex flex-col gap-1.5 text-[13px] text-ink/60">
              Mensaje
              <textarea
                required
                name="message"
                rows={4}
                placeholder="Cuéntanos qué te gustaría trabajar o qué dudas tienes…"
                className="resize-none rounded-2xl border border-ink/10 bg-panel px-4 py-3 text-[14px] text-ink outline-none transition-shadow placeholder:text-ink/35 focus:ring-2 focus:ring-[#9db6e0]"
              />
            </label>

            <div className="mt-6 flex items-center gap-4">
              <button
                type="submit"
                disabled={status !== "idle"}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[13px] text-white transition-transform hover:scale-[1.03] disabled:opacity-60 disabled:hover:scale-100"
              >
                {status === "sending" ? (
                  <>
                    Enviando <Loader2 className="size-3.5 animate-spin" />
                  </>
                ) : (
                  <>
                    Enviar mensaje <ArrowRight className="size-3.5" />
                  </>
                )}
              </button>
              <p role="status" aria-live="polite" className="text-[13px] text-ink/60">
                {status === "sent" && "Gracias, te responderemos muy pronto."}
              </p>
            </div>
          </form>

          <aside className="cf-field flex flex-col justify-between gap-8 rounded-[22px] bg-sage p-7 md:p-9">
            <div>
              <h3 className="cf-info-in text-[20px] font-medium tracking-tight">Habla con nosotros directamente</h3>
              <ul className="mt-6 flex flex-col gap-4">
                {info.map(({ icon: Icon, label, href }) => {
                  const row = (
                    <span className="flex items-start gap-3 text-[13.5px] leading-snug text-ink/80">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white/70">
                        <Icon className="size-4" strokeWidth={1.4} />
                      </span>
                      {label}
                    </span>
                  );
                  return (
                    <li key={label} className="cf-info-in">
                      {href ? (
                        <a href={href} className="transition-opacity hover:opacity-70">
                          {row}
                        </a>
                      ) : (
                        row
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="cf-info-in text-[12.5px] leading-snug text-ink/55">
              Si prefieres, también puedes escribirnos por WhatsApp desde el banner de arriba.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
