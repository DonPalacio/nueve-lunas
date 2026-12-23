import type { Metadata } from "next";
import { FoundationDocuments } from "@/components/site/sections/foundation-documents";
import { FoundationHero } from "@/components/site/sections/foundation-hero";
import { FoundationPhotos } from "@/components/site/sections/foundation-photos";

export const metadata: Metadata = {
  title: "Fundación | IPS Nueve Lunas",
  description: "Quiénes somos como organización sin ánimo de lucro y los documentos públicos de IPS Fundación Nueve Lunas.",
};

export default function FoundationPage() {
  return (
    <>
      <FoundationHero />
      <FoundationPhotos />
      <FoundationDocuments />
    </>
  );
}
