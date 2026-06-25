"use client";

import { useEffect, useState } from "react";
import TestimonialCarousel from "./TestimonialCarousel";
import FAQCarousel from "./FAQCarousel";
import SemarangMarquee from "./SemarangMarquee";
import { useRouter } from "next/navigation";

export default function TentangPage() {
  const router = useRouter();
  const [typedText, setTypedText] = useState("");
  const [showImage, setShowImage] = useState(false);
  const [showMarquee, setShowMarquee] = useState(false);
  
  const fullText = "About Us";

  useEffect(() => {
    let i = 0;
    // 1.2 seconds total for 8 characters = 150ms per character
    const typingInterval = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.substring(0, i));
        i++;
      } else {
        clearInterval(typingInterval);
        // Fade in the image after typing completes
        setShowImage(true);
        // Fade in the marquee slightly after the intro animation starts
        setTimeout(() => {
          setShowMarquee(true);
        }, 1000);
      }
    }, 150);

    return () => clearInterval(typingInterval);
  }, []);

  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className="min-h-screen relative overflow-hidden flex flex-col items-center pt-24">
        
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
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 pt-20">
          <div className="relative flex flex-col items-center justify-center w-full">
            {/* Tiny 80% transparent gray cloud */}
            <div 
              className={`absolute w-[50%] max-w-[500px] h-[40%] bg-black rounded-full blur-[60px] transition-opacity duration-[3000ms] ease-in-out ${showImage ? 'opacity-20' : 'opacity-0'}`}
            />
            
            {/* Glasslayer Image (Middle, half size) */}
            <img 
              src="/assets/images/events/glasslayer.webp"
              alt="Glass Layer"
              decoding="async"
              className={`relative transition-opacity duration-[3000ms] ease-in-out w-[50%] max-w-[500px] object-contain ${showImage ? 'opacity-100' : 'opacity-0'}`}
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

      {/* Three Massive Sections */}
      
      {/* Big Section 1 */}
      <section className="defer-render relative z-20 bg-white pt-32 pb-0 min-h-[120vh] flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] bg-gradient-to-tl from-blue-400/50 to-yellow-400/50 blur-[80px] rounded-full -translate-x-1/8 -translate-y-1/8"></div>
          <div className="absolute bottom-0 right-0 w-[65vw] max-w-[650px] flex justify-center items-center z-10">
            <img
              src="/assets/images/about/minibg1-lite.webp"
              alt="Mini Background 1"
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain object-right-bottom [mask-image:linear-gradient(to_left,black_60%,transparent_100%)]" 
            />
          </div>
        </div>
        <div className="w-full max-w-7xl px-5 sm:px-8 lg:px-12 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 flex-grow relative z-10">
          <div className="flex flex-col gap-16 items-center justify-center pb-32 relative">
            <div className="absolute top-[35%] -right-[20%] w-[600px] h-[600px] bg-cyan-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <div className="absolute top-[60%] -left-[20%] w-[700px] h-[700px] bg-orange-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <img src="/assets/images/about/1.webp" alt="About 1" loading="lazy" decoding="async" className="w-[65%] h-auto rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] object-cover -rotate-6 transition-transform hover:scale-105 hover:-rotate-3 relative z-10" />
            <img src="/assets/images/about/2.webp" alt="About 2" loading="lazy" decoding="async" className="w-[65%] h-auto rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] object-cover rotate-6 transition-transform hover:scale-105 hover:rotate-3 relative z-10" />
          </div>
          <div className="flex flex-col justify-center pb-32 lg:pb-0 lg:-translate-y-[34%]">
            <h2 className="font-serif italic text-4xl lg:text-5xl text-neutral-900 mb-8">
              Who Are <span className="font-bold">We</span>
            </h2>
            <p className="text-justify text-neutral-700 text-lg leading-relaxed">
              Ikastara Semarang adalah wadah berkumpulnya para alumni SMA Taruna Nusantara yang berdomisili atau sedang menempuh pendidikan di kota Semarang. Kami hadir sebagai keluarga kedua, tempat berbagi cerita, pengalaman, dan membangun relasi yang kuat. Lebih dari sekadar komunitas, Ikastara Semarang berkomitmen untuk saling mendukung dan memberikan kontribusi positif bagi anggota dan lingkungan sekitar, dengan menjunjung tinggi nilai-nilai persaudaraan dan kebersamaan yang telah tertanam sejak masa pendidikan.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[35vh] bg-gradient-to-t from-white to-transparent z-30 pointer-events-none"></div>
      </section>

      {/* Big Section 2 */}
      <section className="defer-render relative z-20 bg-white pt-32 pb-0 min-h-[120vh] flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] bg-gradient-to-tr from-violet-400/50 to-green-400/50 blur-[80px] rounded-full translate-x-1/8 -translate-y-1/8"></div>
          <div className="absolute bottom-0 left-0 w-[75vw] max-w-[750px] flex justify-center items-center z-10">
            <img
              src="/assets/images/about/minibg2.webp"
              alt="Mini Background 2"
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain object-left-bottom [mask-image:linear-gradient(to_right,black_40%,transparent_85%)]" 
            />
          </div>
        </div>
        <div className="w-full max-w-7xl px-5 sm:px-8 lg:px-12 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 flex-grow relative z-10">
          <div className="flex flex-col justify-center pb-32 lg:pb-0 lg:-translate-y-[20.5%]">
            <h2 className="font-serif text-4xl lg:text-5xl text-neutral-900 mb-12 text-center lg:text-left">
              What They Say <span className="font-bold">About Us</span>
            </h2>
            <TestimonialCarousel />
          </div>
          <div className="flex flex-col gap-16 items-center justify-center pb-32 relative">
            <div className="absolute top-[30%] -left-[25%] w-[700px] h-[700px] bg-purple-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <div className="absolute top-[55%] -right-[15%] w-[550px] h-[550px] bg-emerald-300/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <img src="/assets/images/about/3.webp" alt="About 3" loading="lazy" decoding="async" className="w-[65%] h-auto rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] object-cover -rotate-6 transition-transform hover:scale-105 hover:-rotate-3 relative z-10" />
            <img src="/assets/images/about/4.webp" alt="About 4" loading="lazy" decoding="async" className="w-[65%] h-auto rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] object-cover rotate-6 transition-transform hover:scale-105 hover:rotate-3 relative z-10" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[35vh] bg-gradient-to-t from-white to-transparent z-30 pointer-events-none"></div>
      </section>

      {/* Big Section 3 */}
      <section className="defer-render relative z-20 bg-white pt-16 pb-32 min-h-[120vh] flex flex-col items-center justify-start overflow-hidden">
        {/* Background Question Marks */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <span className="absolute top-16 left-[5%] md:left-[15%] text-yellow-400 font-bold text-[6rem] md:text-[10rem] rotate-[12deg] select-none" style={{ fontFamily: 'Arial, sans-serif', textShadow: '3px 3px 0px rgba(0,0,0,0.2), 6px 6px 0px rgba(0,0,0,0.1), 10px 10px 20px rgba(0,0,0,0.3)' }}>?</span>
          <span className="absolute top-[35%] right-[2%] md:right-[10%] text-blue-500 font-bold text-[6rem] md:text-[10rem] -rotate-[18deg] select-none" style={{ fontFamily: 'Arial, sans-serif', textShadow: '3px 3px 0px rgba(0,0,0,0.2), 6px 6px 0px rgba(0,0,0,0.1), 10px 10px 20px rgba(0,0,0,0.3)' }}>?</span>
          <span className="absolute bottom-[40%] left-[2%] md:left-[8%] text-orange-500 font-bold text-[6rem] md:text-[10rem] rotate-[22deg] select-none" style={{ fontFamily: 'Arial, sans-serif', textShadow: '3px 3px 0px rgba(0,0,0,0.2), 6px 6px 0px rgba(0,0,0,0.1), 10px 10px 20px rgba(0,0,0,0.3)' }}>?</span>
          <span className="absolute bottom-12 right-[10%] md:right-[20%] text-neutral-900 font-bold text-[6rem] md:text-[10rem] -rotate-[10deg] select-none" style={{ fontFamily: 'Arial, sans-serif', textShadow: '3px 3px 0px rgba(150,150,150,0.5), 6px 6px 0px rgba(150,150,150,0.3), 10px 10px 20px rgba(0,0,0,0.4)' }}>?</span>
        </div>

        <h2 className="relative z-10 font-serif italic text-4xl lg:text-5xl text-neutral-900 mb-16 text-center">
          Frequently Asked <span className="font-bold not-italic">Questions</span>
        </h2>
        
        <div className="relative z-10 w-full max-w-4xl px-5 sm:px-8 lg:px-12 mx-auto flex justify-center mb-2">
          <img src="/assets/images/about/5.webp" alt="About 5" loading="lazy" decoding="async" className="w-[54%] h-auto rounded-xl shadow-lg object-cover transition-all duration-500 hover:scale-[1.03] hover:shadow-2xl hover:-translate-y-2" />
        </div>

        <div className="relative z-10 w-full">
          <FAQCarousel />
        </div>
      </section>
    </main>
  );
}
