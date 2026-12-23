/** Aliados que se muestran en Contacto y en Conócenos. */
export type Ally = {
  name: string;
  sector: string;
  /** logo en /public/images/allies; sin logo se muestran las iniciales */
  logo?: { src: string; width: number; height: number };
  /** true = solo en Contacto: en Conócenos la fila es de cuatro */
  contactOnly?: boolean;
};

export const allies: Ally[] = [
  { name: "Magnetrón", sector: "Industria", logo: { src: "/images/allies/magnetron.webp", width: 240, height: 240 } },
  { name: "Pino Verde", sector: "Empresa aliada" }, // falta el logo: pedirlo al cliente
  {
    name: "Papeles Nacionales",
    sector: "Industria",
    logo: { src: "/images/allies/papeles-nacionales.webp", width: 240, height: 240 },
  },
  { name: "ICBF", sector: "Bienestar Familiar", logo: { src: "/images/allies/icbf.webp", width: 193, height: 240 } },
  // mencionados en el Direccionamiento Estratégico 2026; faltan los logos
  { name: "Empresa de Energía de Pereira", sector: "Energía", contactOnly: true },
  { name: "Liceo Taller San Miguel", sector: "Educación", contactOnly: true },
];
