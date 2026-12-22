import { PageThread } from "@/components/site/page-thread";
import { About } from "@/components/site/sections/about";
import { Business } from "@/components/site/sections/business";
import { Faq } from "@/components/site/sections/faq";
import { Gallery } from "@/components/site/sections/gallery";
import { ServicesApproach } from "@/components/site/sections/services-approach";
import { ServicesBanner } from "@/components/site/sections/services-banner";
import { ServicesList } from "@/components/site/sections/services-list";
import { TestimonialsCarousel } from "@/components/site/sections/testimonials-carousel";

export default function ServicesPage() {
  return (
    <PageThread>
      <ServicesList />
      <ServicesBanner />
      <Business />
      <ServicesApproach />
      <TestimonialsCarousel />
      <About />
      <Faq />
      <Gallery />
    </PageThread>
  );
}
