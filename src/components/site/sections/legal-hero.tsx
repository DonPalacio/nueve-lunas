/** Encabezado de las páginas legales. El contenido está pendiente: lo entrega el cliente. */
export function LegalHero({ title, note }: { title: string; note: string }) {
  return (
    <section className="bg-gradient-to-b from-[#e0eff4] to-[#fdfefb] px-6 pb-28 pt-[184px] md:px-16 md:pt-[216px]">
      <div className="mx-auto max-w-[1100px]">
        <h1 className="max-w-[900px] text-balance text-[clamp(38px,6vw,84px)] font-medium leading-[1] tracking-tight">{title}</h1>
        <p className="mt-8 max-w-[460px] text-[15px] leading-relaxed text-ink/70">{note}</p>
      </div>
    </section>
  );
}
