import type { Metadata } from "next";
import { LegalHero } from "@/components/site/sections/legal-hero";

export const metadata: Metadata = { title: "Política de privacidad | IPS Nueve Lunas" };

export default function PrivacyPage() {
  return <LegalHero title="Política de privacidad" note="Estamos preparando este documento. Muy pronto podrás consultar aquí cómo cuidamos tus datos personales." />;
}
