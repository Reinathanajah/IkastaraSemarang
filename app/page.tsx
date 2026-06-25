import { HeroSectionLogo } from "@/components/site/HeroSectionLogo";
import { HeroTypewriter } from "@/components/site/HeroTypewriter";
import { HomeIntro } from "@/components/site/HomeIntro";
import { PhotoPile } from "@/components/site/PhotoPile";
import { AditSection } from "@/components/site/AditSection";
import { GoldenDust } from "@/components/site/GoldenDust";
import { StarDust } from "@/components/site/StarDust";
import { HeatmapCalendar } from "@/components/site/HeatmapCalendar";
import { MonthlyCashBackground } from "@/components/site/MonthlyCashBackground";
import { EventCardPile } from "@/components/site/EventCardPile";

const heroBackground = "/assets/images/local/bg-homepage-1-lite.webp";

const collageRow1 = [
  "/assets/images/pengurus/bonita1.webp",
  "/assets/images/pengurus/dinda1.webp",
  "/assets/images/pengurus/melati1.webp",
  "/assets/images/pengurus/bonita2.webp",
  "/assets/images/pengurus/dinda2.webp",
  "/assets/images/pengurus/melati2.webp",
  "/assets/images/pengurus/bonita3.webp",
  "/assets/images/pengurus/dinda3.webp",
];
const collageRow2 = [
  "/assets/images/pengurus/dinda3.webp",
  "/assets/images/pengurus/bonita3.webp",
  "/assets/images/pengurus/melati2.webp",
  "/assets/images/pengurus/dinda2.webp",
  "/assets/images/pengurus/bonita2.webp",
  "/assets/images/pengurus/melati1.webp",
  "/assets/images/pengurus/dinda1.webp",
  "/assets/images/pengurus/bonita1.webp",
];
const collageRow3 = [
  "/assets/images/pengurus/melati1.webp",
  "/assets/images/pengurus/bonita2.webp",
  "/assets/images/pengurus/dinda3.webp",
  "/assets/images/pengurus/bonita1.webp",
  "/assets/images/pengurus/melati2.webp",
  "/assets/images/pengurus/dinda2.webp",
  "/assets/images/pengurus/bonita3.webp",
  "/assets/images/pengurus/dinda1.webp",
];
const collageRepeats = 4;

export default function HomePage() {
  return (
    <main className="pt-20">
        <HomeIntro />
        <section
          className="swipe-right-enter relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-white bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${heroBackground}')` }}
        >
        <div className="absolute inset-0 -z-10 bg-white/60" aria-hidden="true" />
        <HeroSectionLogo />
        <div className="absolute left-1/2 top-[2.5%] z-10 w-full max-w-6xl -translate-x-1/2 px-5">
          <HeroTypewriter />
        </div>

        <div className="absolute left-1/2 bottom-0 z-10 w-full max-w-sm -translate-x-1/2 translate-y-[20%] flex flex-col items-center justify-end">
          <GoldenDust count={12} className="absolute -inset-4 sm:-inset-8 md:-inset-12 pointer-events-none z-0" />
          
          <a
            href="/tentang"
            className="floating-about mb-3 relative z-10 block font-['Times_New_Roman',Times,serif] text-[2.4rem] font-bold leading-tight text-black transition duration-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211957]"
          >
            About Us
          </a>

          <a href="/tentang" className="relative z-10 block transition duration-300 hover:scale-[1.02]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/images/local/aboutus_direct.webp"
              alt="Tentang Kami"
              decoding="async"
              className="h-[35vh] min-h-52 max-h-[440px] w-auto object-contain object-bottom relative z-10"
            />
          </a>
        </div>
      </section>

      <section className="defer-render relative overflow-hidden bg-black text-white min-h-[60vh]">
        {/* Background Image Layer */}
        <div className="absolute inset-0 flex flex-col opacity-[65%] grayscale">
          <div className="flex h-1/3 w-max animate-marquee items-center">
            {Array(collageRepeats).fill(collageRow1).flat().map((src, i) => (
              <img key={`r1-${i}`} src={src as string} alt="" loading="lazy" decoding="async" className="h-full aspect-square object-cover" />
            ))}
          </div>
          <div className="flex h-1/3 w-max animate-marquee items-center" style={{ animationDirection: "reverse" }}>
            {Array(collageRepeats).fill(collageRow2).flat().map((src, i) => (
              <img key={`r2-${i}`} src={src as string} alt="" loading="lazy" decoding="async" className="h-full aspect-square object-cover" />
            ))}
          </div>
          <div className="flex h-1/3 w-max animate-marquee items-center">
            {Array(collageRepeats).fill(collageRow3).flat().map((src, i) => (
              <img key={`r3-${i}`} src={src as string} alt="" loading="lazy" decoding="async" className="h-full aspect-square object-cover" />
            ))}
          </div>
        </div>

        <div className="relative z-10 flex w-full h-full items-center justify-center py-20">
          <PhotoPile />
        </div>
      </section>

      <AditSection />

      {/* New White Section */}
      <section className="defer-render relative w-full bg-white border-y border-neutral-100 flex flex-col items-center pt-20 overflow-hidden">
        
        <h1 
          className="relative z-10 text-4xl sm:text-5xl md:text-6xl font-bold text-black mb-12 text-center" 
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          Our Events
        </h1>

        <div className="relative z-10 w-full max-w-7xl px-5 mx-auto flex flex-col md:flex-row items-end flex-grow">
          {/* Left half side: Image and Logo */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-start items-end relative mt-32 md:mt-0">
            <div className="absolute z-30 w-48 sm:w-64 md:w-80 bottom-full mb-[-40px] md:mb-[-60px] animate-float-subtle pointer-events-none drop-shadow-lg">
              <img
                src="/assets/images/events/ikastaraev.webp"
                alt="Ikastara Event Logo"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain -rotate-[12.5deg]"
              />
            </div>
            <img
              src="/assets/images/events/bonitaev.webp"
              alt="Bonita"
              loading="lazy"
              decoding="async"
              className="h-[250px] sm:h-[350px] md:h-[450px] object-contain object-bottom drop-shadow-2xl relative z-20"
            />
          </div>

          {/* Right half side: Image and Cards */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-end items-end relative">
            <div className="absolute z-30 bottom-[140px] sm:bottom-[194px] md:bottom-[234px] w-40 sm:w-60 md:w-[280px] -translate-x-[240%] animate-float-subtle pointer-events-none drop-shadow-lg" style={{ animationDelay: '1.5s' }}>
              <img
                src="/assets/images/events/mauev.webp"
                alt="Mau Event Logo"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain rotate-[15.5deg]"
              />
            </div>
            <img
              src="/assets/images/events/dindaev.webp"
              alt="Dinda"
              loading="lazy"
              decoding="async"
              className="h-[148px] sm:h-[200px] md:h-[240px] object-contain object-bottom drop-shadow-2xl -translate-x-[185%] absolute bottom-0 z-20"
            />
            
            {/* 3D Depth Card Pile */}
            <div className="z-10 w-full flex justify-end pr-5 md:pr-10">
              <EventCardPile />
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Cash Section */}
      <section className="defer-render w-full aspect-[5/3] bg-[#1a234a] relative overflow-hidden flex flex-col items-center justify-start pt-16 sm:pt-24 md:pt-32">
        <MonthlyCashBackground />
        {/* Glow Effects */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
          <div className="w-3/4 h-3/4 bg-blue-500/10 rounded-full blur-[100px]" />
        </div>
        
        <h2 
          className="text-4xl sm:text-5xl md:text-7xl font-bold text-white z-10 tracking-widest drop-shadow-xl text-center"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          Monthly Cash
        </h2>

        {/* Content Container */}
        <div className="relative z-10 w-full max-w-7xl px-5 mx-auto flex flex-col md:flex-row items-end flex-grow">
          {/* Left half side (Heatmap Calendar) */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-start items-center relative h-full">
            <div className="translate-x-[20%] translate-y-[0%] w-full flex md:justify-start justify-center z-30">
              <HeatmapCalendar />
            </div>
          </div>

          {/* Right half side: Image and Floating Elements */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-end items-end relative h-full">
            <StarDust count={15} className="absolute -inset-10 pointer-events-none z-10" />
            
            {/* Floating Rupiah 2 (Top Left of Bonita) */}
            <div className="absolute z-30 bottom-[280px] sm:bottom-[400px] md:bottom-[500px] right-[180px] sm:right-[260px] md:right-[340px] w-16 sm:w-20 md:w-28 animate-float-subtle pointer-events-none drop-shadow-[0_10px_20px_rgba(255,215,0,0.4)]" style={{ animationDelay: '2.5s' }}>
              <img
                src="/assets/images/kas/rupiah2.webp"
                alt="Rupiah Coin"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain -rotate-12"
              />
            </div>

            {/* Floating Rupiah 3 (Top Right of Bonita) */}
            <div className="absolute z-30 bottom-[300px] sm:bottom-[430px] md:bottom-[540px] right-[20px] sm:right-[40px] md:right-[60px] translate-x-[20%] w-20 sm:w-28 md:w-36 animate-float-subtle pointer-events-none drop-shadow-[0_10px_20px_rgba(255,215,0,0.4)]" style={{ animationDelay: '1.8s' }}>
              <img
                src="/assets/images/kas/rupiah3.webp"
                alt="Rupiah Coin"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain rotate-12"
              />
            </div>

            <img
              src="/assets/images/kas/bonitakas.webp"
              alt="Bonita Kas"
              loading="lazy"
              decoding="async"
              className="h-[325px] sm:h-[455px] md:h-[585px] object-contain object-bottom drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative z-20"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

function ProgramItem({
  number,
  title,
  description
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-5">
      <p className="text-2xl font-bold text-white">{number}</p>
      <div className="h-16 w-px bg-white/30" />
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white/12 text-lg font-bold">
        {title.slice(0, 1)}
      </div>
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-white/75">{description}</p>
      </div>
    </div>
  );
}
