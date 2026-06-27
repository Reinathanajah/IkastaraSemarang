"use client";

import { useState, useEffect } from "react";
import { GoldenDust } from "@/components/site/GoldenDust";

function TypewriterText({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 60);
    return () => clearInterval(interval);
  }, [text, started]);

  return (
    <span className={className}>
      {displayed}
      {(!started || displayed.length < text.length) && (
        <span className="animate-pulse border-r-[3px] border-white ml-1 inline-block h-[0.8em] align-baseline"></span>
      )}
    </span>
  );
}

export function AditSection() {
  const [isAdit1, setIsAdit1] = useState(true);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAdit1((prev) => !prev);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section 
      className="defer-render relative w-full h-[600px] sm:h-[800px] bg-[#0A1128] overflow-hidden flex items-center justify-center cursor-pointer md:cursor-auto"
      onClick={() => setIsRevealed(true)}
    >
      <GoldenDust />

      <style>{`
        @keyframes gentleTap {
          0%, 40%, 100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); }
          20% { transform: translate(-50%, -52%) scale(0.96) rotate(-3deg); }
        }
        .animate-gentle-tap {
          animation: gentleTap 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      {/* Blur Overlay (Mobile Only) */}
      <div 
        className={`absolute inset-0 z-[35] bg-black/50 backdrop-blur-md md:hidden transition-opacity duration-700 pointer-events-none ${isRevealed ? 'opacity-100' : 'opacity-0'}`}
      ></div>

      {/* Close/Back Button (Mobile Only) */}
      <button
        className={`absolute top-6 right-6 z-[50] md:hidden text-white p-2 transition-opacity duration-500 ${isRevealed ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={(e) => {
          e.stopPropagation();
          setIsRevealed(false);
        }}
        aria-label="Tutup"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Hand Tap Icon (Mobile Only) */}
      <div 
        className={`absolute top-[84%] left-[55%] z-[26] md:hidden transition-opacity duration-500 pointer-events-none ${isRevealed ? 'opacity-0' : 'opacity-100'}`}
      >
        <img 
          src="/assets/images/local/tangan.webp" 
          alt="Tap to reveal" 
          className="w-20 h-auto animate-gentle-tap drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] [mask-image:linear-gradient(to_bottom,black_85%,transparent_100%)]"
        />
      </div>

      {/* Top Title */}
      <div className="absolute top-12 md:top-20 z-20 w-full flex justify-center pointer-events-none">
        <h1
          className="text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-wider drop-shadow-2xl"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          Ketua Ikastara
        </h1>
      </div>

      {/* Middle Ikastara Image */}
      <img
        src="/assets/images/local/ikastara.webp"
        alt="Ikastara Background Logo"
        loading="lazy"
        decoding="async"
        className="absolute z-0 w-40 md:w-[250px] pointer-events-none -translate-y-[80%] md:-translate-y-[98%]"
      />

      {/* Upper Layer Adit Image kept intact with bottom, moved down 25% */}
      <div className="absolute bottom-0 z-20 w-full flex justify-center pointer-events-none translate-y-[25%]">
        <img
          src={isAdit1 ? "/assets/images/local/adit.webp" : "/assets/images/local/adit2.webp"}
          alt="Adit"
          width={1084}
          height={992}
          loading="lazy"
          decoding="async"
          className="h-[400px] sm:h-[550px] md:h-[650px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-300"
        />
      </div>

      {/* Text overlay Container - Left (Name) and Right (Quote) */}
      <div className={`absolute bottom-4 md:bottom-24 z-[40] w-full max-w-6xl px-5 mx-auto flex flex-col md:flex-row justify-between items-end md:items-center pointer-events-none gap-4 md:gap-0 transition-opacity duration-700 ${!isRevealed ? 'opacity-0 md:opacity-100' : 'opacity-100'}`}>
        
        {/* Left Side: Name and Year */}
        <div 
          className="flex flex-col items-center md:items-end text-white text-center md:text-right w-full md:w-80"
          style={{ fontFamily: '"Times New Roman", Times, serif', textShadow: '0 4px 12px rgba(0,0,0,0.8)' }}
        >
          <h2 className="text-2xl sm:text-4xl font-bold mb-2 min-h-[80px] md:min-h-0">
            <TypewriterText text="Aditya Sarief Darmasetiawan" delay={200} />
          </h2>
          <p className="text-sm sm:text-xl font-semibold text-white/90 tracking-[0.15em] mt-1">
            2026 - 2029
          </p>
        </div>

        {/* Right Side: Description */}
        <div 
          className="flex flex-col items-center md:items-start text-white text-justify w-full md:w-80"
          style={{ fontFamily: '"Times New Roman", Times, serif', textShadow: '0 4px 12px rgba(0,0,0,0.8)' }}
        >
          <p className="text-sm sm:text-xl font-normal text-white/95 leading-relaxed">
            Lulusan <b>SMA Taruna Nusantara Angkatan 13</b> yang menamatkan perkuliahan di jurusan <i>Elektro ITB</i>. Lebih dari satu dekade, berkarya di <b>pemerintahan, BUMN, dan sektor strategis nasional</b>, dengan fokus pada <i>transformasi, kebijakan, dan pembangunan berkelanjutan</i>.
          </p>
        </div>

      </div>
    </section>
  );
}
