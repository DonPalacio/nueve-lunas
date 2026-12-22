import { AboutAllies } from "@/components/site/sections/about-allies";
import { AboutHero } from "@/components/site/sections/about-hero";
import { AboutHistory } from "@/components/site/sections/about-history";
import { AboutManifesto } from "@/components/site/sections/about-manifesto";
import { AboutMission } from "@/components/site/sections/about-mission";
import { AboutTeam } from "@/components/site/sections/about-team";

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutManifesto />
      <AboutMission />
      <AboutHistory />
      <AboutTeam />
      <AboutAllies />
    </>
  );
}
