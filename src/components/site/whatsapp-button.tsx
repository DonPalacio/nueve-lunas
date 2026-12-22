import { MessageCircle } from "lucide-react";

const MESSAGE = "Hola, quiero información para agendar una cita en Nueve Lunas";
const HREF = `https://wa.me/573013191254?text=${encodeURIComponent(MESSAGE)}`;

/** Botón flotante de WhatsApp: fijo en la esquina del marco, en todas las páginas. */
export function WhatsAppButton() {
  return (
    <a
      href={HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="absolute bottom-5 right-5 z-40 grid size-[52px] place-items-center rounded-full bg-[#0080a5] text-white shadow-[0_12px_28px_-12px_rgba(0,80,110,0.7)] transition-[scale,background-color] hover:scale-105 hover:bg-[#00577a]"
    >
      <MessageCircle className="size-[22px]" strokeWidth={1.7} />
    </a>
  );
}
