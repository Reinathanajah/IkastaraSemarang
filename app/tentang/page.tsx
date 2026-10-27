"use client";

import { AboutHero } from "@/components/site/about/AboutHero";
import { WhoAreWeSection } from "@/components/site/about/WhoAreWeSection";
import { TestimonialsSection } from "@/components/site/about/TestimonialsSection";
import { IconDefinitionSection } from "@/components/site/about/IconDefinitionSection";
import { FAQSection } from "@/components/site/about/FAQSection";

export default function TentangPage() {
  return (
    <main className="bg-white">
      <AboutHero />
      <WhoAreWeSection />
      <TestimonialsSection />
      <IconDefinitionSection />
      <FAQSection />
    </main>
  );
}
