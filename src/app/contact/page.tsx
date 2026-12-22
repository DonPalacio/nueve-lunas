import { ContactHero } from "@/components/site/sections/contact-hero";
import { ContactLocation } from "@/components/site/sections/contact-location";
import { ContactSocial } from "@/components/site/sections/contact-social";
import { ContactTrust } from "@/components/site/sections/contact-trust";

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactLocation />
      <ContactSocial />
      <ContactTrust />
    </>
  );
}
