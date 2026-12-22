"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Photo } from "../photo";
import { useScroller } from "../scroller-context";

type Area = "direccion" | "psicologia" | "administrativo";

type Member = {
  name: string;
  /** cargo corto, sacado de la biografía */
  role: string;
  area: Area;
  /** biografía tal como la entregó la fundación; cada elemento es un párrafo */
  bio: string[];
  /** foto en /public/images/team/; sin foto se muestran las iniciales */
  photo?: string;
};

const team: Member[] = [
  {
    name: "Luz Elena Ospina",
    photo: "/images/team/luz-elena.webp",
    role: "Fundadora y representante legal",
    area: "direccion",
    bio: [
      "Soy Luz Elena Ospina, psicóloga, fundadora y representante legal de IPS Fundación Nueve Lunas. Cuento con más de 20 años de experiencia profesional acompañando procesos de salud mental y desarrollo humano. Soy especialista en Farmacodependencia y en Psicología Clínica, y magíster en Educación y en Ingeniería Pedagógica.",
      "Me apasiona el trabajo creativo con grupos, familias y comunidades. Desde la dirección de Nueve Lunas lideró el direccionamiento estratégico y el diseño de programas innovadores de bienestar que unen el rigor científico con la calidez humana. Amo profundamente a mi familia y mi profesión, y siento que mi propósito de vida y mis dones cobran pleno sentido al servicio de las personas a través de la psicología.",
    ],
  },
  {
    name: "Yeny Gutiérrez",
    photo: "/images/team/yeny.webp",
    role: "Coordinadora general",
    area: "direccion",
    bio: [
      "Soy Yeny Gutiérrez, Coordinadora General de IPS Fundación Nueve Lunas, institución a la que pertenezco desde hace casi siete años y donde he tenido la oportunidad de crecer personal y profesionalmente en diferentes roles. Me caracterizo por ser alegre, comprometida, dinámica y recursiva, con facilidad para encontrar soluciones, asumir retos y aportar nuevas ideas. Disfruto aprender y trabajar por el crecimiento de la institución. En mi vida personal amo la música, el baile, compartir con mi familia, salir a puebliar y conocer nuevos lugares.",
    ],
  },
  {
    name: "Ángela María Giraldo Valencia",
    photo: "/images/team/angela.webp",
    role: "Coordinadora de atención psicológica",
    area: "direccion",
    bio: [
      "Psicóloga, con experiencia en el ámbito social y comunitario. Actualmente coordina procesos de atención psicológica especializada en Fundación IPS Nueve Lunas, desde donde orienta la gestión de los servicios, el liderazgo de equipos y el fortalecimiento de los procesos de atención clínica.",
      "Mi trayectoria ha estado vinculada al trabajo con personas, familias y comunidades, integrando la gestión institucional, la articulación de equipos y el compromiso con la protección y garantía de derechos de niños, niñas y adolescentes. Su ejercicio profesional combina liderazgo, visión organizacional y una perspectiva humana del servicio.",
    ],
  },
  {
    name: "Adriana Marcela García Valencia",
    photo: "/images/team/adriana.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy psicóloga con orientación clínica, especialista en Psicoterapia y Consultoría Sistémica y en Gerencia de la Seguridad y Salud en el Trabajo. Cuento con más de 19 años de experiencia en el sector de la salud mental, acompañando procesos terapéuticos con niños, niñas, adolescentes y sus familias, así como en programas de atención y protección del ICBF. Me caracterizo por mi compromiso, responsabilidad, capacidad de trabajo en equipo y orientación al logro. Actualmente hago parte del equipo de IPS Fundación Nueve Lunas, donde brindo atención psicológica especializada. Me considero una persona alegre, carismática y apasionada por mi profesión. Fuera del ámbito laboral, disfruto especialmente mi faceta como tía de Danna, Valentín, Juan Martín y Violeta.",
    ],
  },
  {
    name: "Silvana Pineda",
    photo: "/images/team/silvana.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy Silvana Pineda, psicóloga clínica, especialista en el acompañamiento de niños, niñas, adolescentes y sus familias. Mi enfoque terapéutico se basa en la terapia cognitivo-conductual (TCC), desde una perspectiva ética y fundamentada en la evidencia científica. Hago parte del equipo de IPS Nueve Lunas, donde acompaño procesos de evaluación, intervención y seguimiento psicológico, promoviendo el bienestar emocional y el desarrollo personal. Me caracterizo por ser empática, cercana y comprometida. Disfruto aprender, leer y utilizar herramientas creativas que permitan hacer de cada proceso terapéutico una experiencia significativa.",
    ],
  },
  {
    name: "Manuela Londoño",
    photo: "/images/team/manuela.webp",
    role: "Psicoterapeuta · Infancia y adolescencia",
    area: "psicologia",
    bio: [
      "Soy Manuela Londoño, psicóloga y especialista en Psicología Clínica con énfasis en Infancia y Adolescencia. Actualmente me desempeño como psicoterapeuta en IPS Nueve Lunas, acompañando a niños, niñas, adolescentes y sus familias en procesos de restablecimiento de derechos, fortaleciendo sus recursos emocionales y personales. Me caracterizo por ser una persona reflexiva, empática y que disfruta de las cosas sencillas, la naturaleza y los espacios a solas. Soy mamá perruna de Duncan y Rocky, amante de las películas de terror y los pódcast de psicología e historias paranormales. Un dato curioso sobre mí es que ¡puedo quedarme dormida casi en cualquier lugar!",
    ],
  },
  {
    name: "Ricardo Andrés Sandoval Ramírez",
    photo: "/images/team/ricardo.webp",
    role: "Psicólogo clínico",
    area: "psicologia",
    bio: [
      "Soy Ricardo Andrés Sandoval Ramírez, psicólogo con 14 años de experiencia profesional y especialista en Psicología Clínica, con énfasis en psicoterapia con niños y adolescentes. Mi enfoque terapéutico se basa en la terapia cognitivo-conductual (TCC) y cuento con experiencia en el acompañamiento de niños, adolescentes, adultos y familias, promoviendo su bienestar emocional y salud mental. Me apasiona comprender el comportamiento humano y acompañar cada proceso desde la escucha, el respeto y la evidencia científica. En mi vida personal disfruto de la música, el fútbol, la creatividad y el aprendizaje constante.",
    ],
  },
  {
    name: "Pilar Chaverra",
    photo: "/images/team/pilar.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy Pilar Chaverra, psicóloga clínica con experiencia en el acompañamiento de procesos de duelo, cuidados paliativos, trastornos del estado de ánimo y otras experiencias vitales. Mi enfoque integra las corrientes humanista y sistémica, reconociendo la historia, los vínculos y el contexto de cada persona. Me caracterizo por brindar una escucha cercana, respetuosa y libre de juicios, promoviendo el bienestar emocional, el autoconocimiento y el fortalecimiento de los recursos personales. En mi vida personal disfruto aprender, viajar, fotografiar, conectar con la naturaleza, compartir con mis gatos y, por supuesto, acompañar una buena conversación con un café.",
    ],
  },
  {
    name: "Dayana María Vélez Ricardo",
    photo: "/images/team/dayana.webp",
    role: "Psicóloga · Neuropsicología clínica",
    area: "psicologia",
    bio: [
      "Soy Dayana María Vélez Ricardo, psicóloga con formación en Neuropsicología Clínica y experiencia en el acompañamiento de niños, niñas, adolescentes y sus familias. Hago parte del equipo de IPS Nueve Lunas, donde brindo atención desde una perspectiva humana e integral, promoviendo el bienestar emocional, la regulación emocional y el fortalecimiento de los recursos personales y familiares. Me caracterizo por una atención basada en la empatía, el respeto y la confianza. En mi vida personal disfruto de la naturaleza, las plantas, el yoga y la meditación, actividades que me permiten encontrar tranquilidad y equilibrio.",
    ],
  },
  {
    name: "Estefanía Navarro",
    photo: "/images/team/estefania.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy psicóloga clínica, especialista en Psicoterapia y Consultoría Sistémica y en Gerencia del Talento Humano, con formación en EMDR y disociación en niños, niñas y adolescentes. Cuento con más de 15 años de experiencia en el área clínica, incluyendo más de siete años de acompañamiento psicológico especializado en el ICBF. Me caracterizo por ser empática, paciente, bondadosa, persistente y comprometida con mi labor. Disfruto trabajar en equipo y aportar al bienestar de las personas. En mi vida personal soy amante de la lectura, los viajes, los animales y las buenas amistades. Además, participo en fundaciones que apoyan a animales en situación de calle y a familias palestinas.",
    ],
  },
  {
    name: "Valentina Arcila Pineda",
    photo: "/images/team/valentina-arcila.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy psicóloga de la Universidad Católica de Pereira, especialista en Psicología Clínica con énfasis en Psicoterapia de Niños, Niñas y Adolescentes. Actualmente curso una maestría en Psicoterapia con énfasis en Terapias de Tercera Generación. Hago parte de IPS Nueve Lunas, donde acompaño procesos psicoterapéuticos con niños, niñas y adolescentes desde una mirada clínica, ética y humana. Me interesa especialmente el trabajo con mujeres y la terapia narrativa. Soy apasionada por la literatura y fundadora de un club de lectura, un espacio dedicado a compartir historias, libros y conversaciones.",
    ],
  },
  {
    name: "María Alejandra Salgado",
    photo: "/images/team/maria-alejandra.webp",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Hola hola, soy María Alejandra Salgado, licenciada en psicología, dedicada a la psicología clínica. Cuento con 4 años de experiencia en acompañamiento emocional a niños, niñas, adolescentes, adultos jóvenes y adultos, enfocada en procesos de atención y prevención del suicidio, terapia breve e intervención de ansiedad y depresión. Trabajo desde un enfoque cognitivo-conductual e integrativo, utilizando herramientas prácticas que permitan generar cambios reales en el día a día, siempre respetando el ritmo y proceso individual. En mis consultas encontrarás un espacio de escucha activa, comprensión y momentos de risas. Trabajo actualmente como psicóloga en modalidad particular en Fundación IPS Nueve Lunas. Disfruto del deporte y el arte.",
    ],
  },
  {
    name: "Gloria Isabel Valencia Muriel",
    role: "Psicóloga clínica",
    area: "psicologia",
    bio: [
      "Soy Gloria Isabel Valencia Muriel, psicóloga con 15 años de experiencia en el campo clínico, principalmente en el acompañamiento de niños, niñas y adolescentes. Hago parte del equipo de profesionales que acompaña procesos del ICBF y cuento con formación en prevención del suicidio, autolesiones, primeros auxilios psicológicos, intervención en crisis y certificación en Traumatic Incident Reduction (TIR). Me caracterizo por ser alegre, amable y creativa, especialmente cuando trabajo en temas que me apasionan. Eso sí, ¡prefiero estar detrás de las cámaras y evitar aparecer en las redes sociales!",
    ],
  },
  {
    name: "Juan Manuel",
    photo: "/images/team/juan-manuel.webp",
    role: "Psicólogo clínico",
    area: "psicologia",
    bio: [
      "Hola, soy Juan Manuel y soy psicólogo clínico de la IPS Nueve Lunas. Soy Magíster en Ciencias de la Educación con Énfasis en Investigación, y actualmente estoy cursando mi segunda maestría en Terapias Psicológicas de Tercera Generación. Tengo experiencia en atención psicoterapéutica alrededor de 7 años y 4 años como supervisor clínico y docente universitario en programas de pregrado en psicología y posgrado en Especialización en Psicología Clínica.",
      "Mi interés terapéutico gira alrededor del tratamiento del trauma, afectaciones en desregulación emocional e intervención de impulsos además de intervención en conducta autolesiva y conducta suicida.",
    ],
  },
  {
    name: "Valentina Holguín",
    photo: "/images/team/valentina-holguin.webp",
    role: "Psicóloga y sexóloga clínica",
    area: "psicologia",
    bio: [
      "Soy Valentina Holguín, psicóloga, especialista en Terapia Sistémica Breve y sexóloga clínica. En IPS Nueve Lunas acompaño procesos terapéuticos con adultos, adolescentes y parejas, desde una mirada humana, sistémica y vincular, promoviendo el autoconocimiento y la construcción de relaciones más sanas. Me interesa reconocer las historias, los recursos y las posibilidades de cada persona para favorecer cambios significativos. En mi tiempo libre disfruto observar aves, aprender de ellas, escuchar su canto y tejer.",
    ],
  },
  {
    name: "Sofía Jaramillo",
    photo: "/images/team/sofia.webp",
    role: "Auxiliar administrativa · Coordinadora SIGE",
    area: "administrativo",
    bio: [
      "Soy Sofía Jaramillo, profesional en Psicología y hago parte del equipo de IPS Nueve Lunas desde hace un año, donde me desempeño como auxiliar administrativa y coordinadora SIGE. Acompaño procesos administrativos, organizacionales y de gestión institucional, aportando mis habilidades de planeación, organización y coordinación. Me caracterizo por ser alegre, empática, solidaria y comprometida. Disfruto trabajar en equipo, construir relaciones basadas en el respeto y la confianza, y promover espacios donde las personas se sientan escuchadas, valoradas y reconocidas.",
    ],
  },
  {
    name: "Laura Victoria Jaramillo Mejía",
    photo: "/images/team/vicky.webp",
    role: "Auxiliar contable",
    area: "administrativo",
    bio: [
      "Soy Laura Victoria Jaramillo Mejía, conocida en la IPS como Vicky, Vickysilla, Vickilandia; soy auxiliar contable y hago parte del área financiera de Nueve Lunas. Me encargo de los números de la institución en compañía de la contadora. Me gusta creer en la humanidad y en la sabiduría del tiempo, mi color favorito es el negro, amo los atardeceres de Pereira y los gatos.",
    ],
  },
  {
    name: "Katherine Patiño",
    photo: "/images/team/katherine.webp",
    role: "Auxiliar de recepción",
    area: "administrativo",
    bio: [
      "Soy Katherine Patiño y hago parte del equipo de IPS Fundación Nueve Lunas desde hace dos años y medio, desempeñándome como auxiliar de recepción. Me encargo de brindar una bienvenida cálida a nuestros usuarios, ofreciendo una atención amable, respetuosa y oportuna. Me caracterizo por ser responsable, comprometida y dedicada a mi labor. Además, soy amante del arte y las manualidades, actividades en las que encuentro una forma de expresar mi creatividad e imaginación. Me siento orgullosa de contribuir al bienestar de nuestros usuarios y al crecimiento de Nueve Lunas.",
    ],
  },
  {
    name: "Beatriz Elena Bueno",
    photo: "/images/team/beatriz.webp",
    role: "Servicios generales",
    area: "administrativo",
    bio: [
      "Soy Beatriz Elena Bueno, una persona alegre, trabajadora, responsable y comprometida. Cuento con formación académica de bachillerato y experiencia en el área de servicios generales, donde me caracterizo por mi dedicación, colaboración y disposición para aprender. Disfruto trabajar en equipo y aportar siempre lo mejor de mí. Mi familia, conformada por mi esposo, mis tres hijos y mi nieto, es mi mayor motivación. Me definen la perseverancia, la actitud positiva y las ganas de salir adelante y aprender algo nuevo cada día.",
    ],
  },
];

const filters: { id: Area | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "direccion", label: "Dirección" },
  { id: "psicologia", label: "Psicología" },
  { id: "administrativo", label: "Administrativo" },
];

/** Degradados pastel de los pincelazos del sitio: uno por persona, rotando. */
const tints = [
  "from-[#bfe3f5] via-[#d6d2f4] to-[#f6d3e6]",
  "from-[#cdeeb8] via-[#f4efb4] to-[#bfe9d9]",
  "from-[#fbd5bd] via-[#f8cadf] to-[#dccdf5]",
  "from-[#d3eaf2] via-[#e0eff4] to-[#fbd5bd]",
];

function initials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

/** Retrato: la foto si existe; si no, las iniciales sobre un degradado pastel. */
function Portrait({ member, index, large = false }: { member: Member; index: number; large?: boolean }) {
  if (member.photo) {
    return (
      <Photo
        src={member.photo}
        alt={member.name}
        sizes={large ? "460px" : "220px"}
        position={large ? "50% 22%" : "50% 30%"}
        className="absolute inset-0"
      />
    );
  }
  return (
    <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${tints[index % tints.length]}`}>
      <span className={`font-semibold tracking-tight text-ink/70 ${large ? "text-[64px]" : "text-[40px]"}`}>{initials(member.name)}</span>
    </div>
  );
}

export function AboutTeam() {
  const root = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const { scroller } = useScroller();
  const [filter, setFilter] = useState<Area | "todos">("todos");
  const [open, setOpen] = useState(false);
  // persona mostrada en el panel; se conserva al cerrar para que no se vacíe durante la animación de salida
  const [current, setCurrent] = useState(0);

  const visible = team.map((m, i) => ({ m, i })).filter(({ m }) => filter === "todos" || m.area === filter);
  const member = team[current];

  // flechas deshabilitadas en los extremos
  const [edges, setEdges] = useState({ prev: false, next: true });
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const prev = el.scrollLeft > 4;
      const next = el.scrollLeft < max - 4;
      setEdges((e) => (e.prev === prev && e.next === next ? e : { prev, next }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [filter]);

  const scrollStrip = (dir: 1 | -1) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 700), behavior: "smooth" });
  };
  const openMember = (i: number) => {
    setCurrent(i);
    setOpen(true);
  };
  // anterior / siguiente dentro del filtro actual
  const step = (dir: 1 | -1) => {
    const pos = visible.findIndex(({ i }) => i === current);
    const next = visible[(pos + dir + visible.length) % visible.length];
    if (next) setCurrent(next.i);
  };

  useGSAP(
    () => {
      if (!scroller) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, scroller, start: "top 75%" };
        gsap.from(".tm-head > *", { opacity: 0, y: 24, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: st });
        gsap.from(".tm-card", { opacity: 0, y: 40, duration: 0.9, stagger: 0.06, delay: 0.2, ease: "power3.out", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [scroller] },
  );

  return (
    <section ref={root} id="equipo" className="overflow-hidden py-24">
      <div className="tm-head flex flex-wrap items-end justify-between gap-6 px-6 md:px-[46px]">
        <div className="max-w-[560px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e0eff4] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-[#0080a5]">
            <span className="size-1.5 rounded-full bg-[#0080a5]" aria-hidden />
            Nuestro equipo
          </span>
          <h2 className="mt-4 text-[clamp(32px,3.6vw,50px)] font-semibold leading-[1.05] tracking-[-0.03em]">
            Las personas detrás de cada proceso
          </h2>
          <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-ink/60">
            Psicólogas, psicólogos y un equipo administrativo que hace posible que cada encuentro sea cálido y cuidado.
          </p>
        </div>

        {/* flechas de paginación: dos círculos finos que se llenan de azul al pasar el mouse */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            disabled={!edges.prev}
            aria-label="Ver anteriores"
            className="group/arrow grid size-12 cursor-pointer place-items-center rounded-full border border-ink/10 text-ink transition-[background-color,border-color,color,opacity] duration-300 hover:border-[#0080a5] hover:bg-[#0080a5] hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:border-ink/10 disabled:hover:bg-transparent disabled:hover:text-ink"
          >
            <ArrowLeft className="size-[18px] transition-transform duration-300 group-hover/arrow:-translate-x-0.5 group-disabled/arrow:translate-x-0" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            disabled={!edges.next}
            aria-label="Ver siguientes"
            className="group/arrow grid size-12 cursor-pointer place-items-center rounded-full border border-ink/10 text-ink transition-[background-color,border-color,color,opacity] duration-300 hover:border-[#0080a5] hover:bg-[#0080a5] hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:border-ink/10 disabled:hover:bg-transparent disabled:hover:text-ink"
          >
            <ArrowRight className="size-[18px] transition-transform duration-300 group-hover/arrow:translate-x-0.5 group-disabled/arrow:translate-x-0" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* filtros por área */}
      <div className="tm-head mt-8 flex flex-wrap gap-2 px-6 md:px-[46px]" role="group" aria-label="Filtrar por área">
        {filters.map((f) => {
          const count = f.id === "todos" ? team.length : team.filter((m) => m.area === f.id).length;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(f.id);
                strip.current?.scrollTo({ left: 0, behavior: "smooth" });
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                active ? "bg-ink text-white" : "border border-ink/10 bg-white text-ink/70 hover:bg-panel"
              }`}
            >
              {f.label}
              <span className={`text-[11px] ${active ? "text-white/60" : "text-ink/35"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* carrusel horizontal de retratos en dos filas */}
      <div
        ref={strip}
        className="no-scrollbar mt-8 grid auto-cols-[min(200px,42vw)] grid-flow-col grid-rows-2 items-start gap-x-3 gap-y-6 snap-x snap-mandatory overflow-x-auto scroll-smooth scroll-px-6 px-6 pb-4 md:scroll-px-[46px] md:px-[46px]"
      >
        {visible.map(({ m, i }) => (
          <button
            key={m.name}
            type="button"
            onClick={() => openMember(i)}
            className="tm-card group relative flex w-full cursor-pointer snap-start flex-col text-left"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]">
              <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.05]">
                <Portrait member={m} index={i} />
              </div>
              <span className="absolute bottom-3 right-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-white/45 bg-white/15 pl-3 pr-1 text-[12px] font-medium text-white shadow-[0_8px_24px_-14px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors duration-300 group-hover:bg-white/25">
                Info
                <span className="grid size-6 place-items-center rounded-full border border-white/50 bg-white/25 text-white backdrop-blur-md transition-transform duration-300 group-hover:rotate-90">
                  <Plus className="size-3.5" strokeWidth={2} />
                </span>
              </span>
            </div>
            <p className="mt-3 px-1 text-[15px] font-semibold leading-tight tracking-tight">{m.name}</p>
            <p className="mt-1 px-1 text-[12.5px] leading-snug text-ink/55">{m.role}</p>
          </button>
        ))}
      </div>

      {/* ventana centrada con la biografía: foto grande a la izquierda, texto a la derecha */}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-md transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            data-lenis-prevent
            className="fixed left-1/2 top-1/2 z-50 flex h-[calc(100dvh-16px)] w-[calc(100vw-16px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[26px] bg-[#fdfefb] shadow-[0_40px_120px_-30px_rgba(0,40,60,0.55)] outline-none transition-[scale,opacity] duration-300 ease-out data-[ending-style]:scale-[0.96] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 md:grid md:h-[min(680px,calc(100dvh-48px))] md:w-[min(1040px,calc(100vw-48px))] md:grid-cols-[0.85fr_1fr] md:rounded-[30px]"
          >
            {/* foto */}
            <div className="relative h-[42%] shrink-0 overflow-hidden md:h-full md:p-3 md:pr-0">
              <div className="relative h-full overflow-hidden md:rounded-[22px]">
                <Portrait key={current} member={member} index={current} large />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent max-md:hidden" />
                <span className="absolute bottom-4 left-4 inline-flex items-center rounded-full border border-white/45 bg-white/15 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md max-md:hidden">
                  Nueve Lunas · Pereira
                </span>
              </div>
            </div>

            {/* texto */}
            <Dialog.Close
              aria-label="Cerrar"
              className="absolute right-4 top-4 z-10 grid size-10 cursor-pointer place-items-center rounded-full border border-ink/10 bg-white/80 backdrop-blur-md transition-colors hover:bg-white md:right-5 md:top-5"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Dialog.Close>

            <div className="relative flex min-h-0 flex-1 flex-col">
              <div className="flex-1 overflow-y-auto px-6 pb-6 pt-6 md:px-10 md:pt-12">
                <span className="inline-flex rounded-full bg-[#e0eff4] px-3 py-1 text-[12px] font-medium text-[#0080a5]">
                  {member.role}
                </span>
                <Dialog.Title className="mt-3 max-w-[90%] text-[clamp(26px,2.6vw,36px)] font-semibold leading-[1.08] tracking-[-0.025em]">
                  {member.name}
                </Dialog.Title>
                <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-ink/70">
                  {member.bio.map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
              </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-ink/10 px-5 py-4 md:px-10">
              <button
                type="button"
                onClick={() => step(-1)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/10 px-4 py-2.5 text-[13px] font-medium transition-colors hover:bg-panel"
              >
                <ArrowLeft className="size-3.5" /> Anterior
              </button>
              <span className="text-[12px] tabular-nums text-ink/40">
                {visible.findIndex(({ i }) => i === current) + 1} / {visible.length}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0080a5] px-4 py-2.5 text-[13px] font-medium text-white transition-transform hover:scale-[1.03]"
              >
                Siguiente <ArrowRight className="size-3.5" />
              </button>
            </div>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
