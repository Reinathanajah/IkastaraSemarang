"use client";

import { useEffect, useState } from "react";
import SemarangMarquee from "./SemarangMarquee";

const fullText = "About Us";

export function AboutHero() {
  const [typedText, setTypedText] = useState("");
  const [showImage, setShowImage] = useState(false);
  const [showMarquee, setShowMarquee] = useState(false);

  useEffect(() => {
    let i = 0;
    let marqueeTimeout: ReturnType<typeof setTimeout> | undefined;
    const typingInterval = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.substring(0, i));
        i++;
      } else {
        clearInterval(typingInterval);
        setShowImage(true);
        marqueeTimeout = setTimeout(() => {
          setShowMarquee(true);
        }, 1000);
      }
    }, 150);

    return () => {
      clearInterval(typingInterval);
      if (marqueeTimeout) clearTimeout(marqueeTimeout);
    };
  }, []);

  return (
          <section className="min-h-[60vh] lg:min-h-screen relative overflow-hidden flex flex-col items-center pt-24 lg:pt-32">

        <SemarangMarquee show={showMarquee} />

        {/* Blur overlay for the central column to smoothly blur marquee */}
        <div
          className={`absolute inset-0 pointer-events-none z-[5] backdrop-blur-[6px] transition-opacity duration-[3000ms] ease-in-out ${showImage ? 'opacity-100' : 'opacity-0'}`}
          style={{
            maskImage: 'radial-gradient(ellipse at center, black 15%, transparent 45%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 15%, transparent 45%)'
          }}
        />

        {/* Title (Top Middle) */}
        <h1
          className="text-black font-bold text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-wide min-h-[1.2em] flex items-center z-20 relative"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          {typedText}
          {!showImage && <span className="animate-pulse font-light ml-1 text-neutral-400">|</span>}
        </h1>

        {/* Center Image & Text Container */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 pt-20 lg:pt-0">
          <div className="relative flex flex-col items-center justify-center w-full">
            {/* Tiny 80% transparent gray cloud */}
            <div
              className={`absolute w-[50%] max-w-[500px] h-[40%] bg-black rounded-full blur-[60px] transition-opacity duration-[3000ms] ease-in-out ${showImage ? 'opacity-20' : 'opacity-0'}`}
            />

            <img
              src="/assets/images/about/layerglass.webp"
              alt="Layer Glass"
              width={1258}
              height={598}
              decoding="async"
              className={`relative transition-opacity duration-[3000ms] ease-in-out w-[80%] md:w-[50%] max-w-[500px] object-contain ${showImage ? 'opacity-100' : 'opacity-0'}`}
            />

            {/* Vintage Quote */}
            <h2
              className={`relative mt-8 text-neutral-800 text-3xl sm:text-4xl md:text-5xl italic tracking-widest drop-shadow-sm transition-opacity duration-[3000ms] ease-in-out delay-500 ${showImage ? 'opacity-100' : 'opacity-0'}`}
              style={{ fontFamily: '"Baskerville", "Playfair Display", "Didot", "Times New Roman", serif' }}
            >
              "Asah, Asih, Asuh"
            </h2>
          </div>
        </div>
      </section>
  );
}
