/** Aliados que se muestran en Contacto y en Conócenos. */
export type Ally = {
  name: string;
  sector: string;
  /** logo en /public/images/allies; sin logo se muestran las iniciales */
  logo?: { src: string; width: number; height: number };
  /** true = relleno provisional para ver el diseño en local: quitar antes de publicar */
  placeholder?: boolean;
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
  // provisionales, solo para ver cómo se ve la cuadrícula llena
  {
    name: "Universidad Tecnológica de Pereira",
    sector: "Educación",
    logo: { src: "/images/allies/utp.webp", width: 240, height: 240 },
    placeholder: true,
  },
  {
    name: "Comfamiliar Risaralda",
    sector: "Caja de compensación",
    logo: { src: "/images/allies/comfamiliar.webp", width: 202, height: 45 },
    placeholder: true,
  },
];
