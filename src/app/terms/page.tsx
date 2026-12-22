import type { Metadata } from "next";
import { LegalHero } from "@/components/site/sections/legal-hero";

export const metadata: Metadata = { title: "Términos de uso | IPS Nueve Lunas" };

export default function TermsPage() {
  return <LegalHero title="Términos de uso" note="Estamos preparando este documento. Muy pronto podrás consultarlo aquí." />;
}
