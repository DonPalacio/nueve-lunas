import { ContactHero } from "@/components/site/sections/contact-hero";
import { ContactForm } from "@/components/site/sections/contact-form";
import { ContactSocial } from "@/components/site/sections/contact-social";
import { ContactTrust } from "@/components/site/sections/contact-trust";

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactForm />
      <ContactSocial />
      <ContactTrust />
    </>
  );
}
