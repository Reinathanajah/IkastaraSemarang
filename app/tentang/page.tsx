import type { Metadata } from "next";
import { AboutHero } from "@/components/site/about/AboutHero";
import { WhoAreWeSection } from "@/components/site/about/WhoAreWeSection";
import { TestimonialsSection } from "@/components/site/about/TestimonialsSection";
import { IconDefinitionSection } from "@/components/site/about/IconDefinitionSection";
import { FAQSection } from "@/components/site/about/FAQSection";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Mengenal lebih dekat Ikastara Semarang, ikatan alumni SMA Taruna Nusantara pengurus daerah Semarang.",
  alternates: { canonical: "/tentang" },
  openGraph: {
    title: "Tentang Kami | Ikastara Semarang",
    description: "Mengenal lebih dekat Ikastara Semarang, ikatan alumni SMA Taruna Nusantara pengurus daerah Semarang.",
    url: "/tentang",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tentang Kami | Ikastara Semarang",
    description: "Mengenal lebih dekat Ikastara Semarang, ikatan alumni SMA Taruna Nusantara pengurus daerah Semarang.",
  },
};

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
