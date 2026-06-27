"use client";

import { useEffect, useState } from "react";
import TestimonialCarousel from "./TestimonialCarousel";
import FAQCarousel from "./FAQCarousel";
import SemarangMarquee from "./SemarangMarquee";
import AboutPhotoStack from "../../components/site/AboutPhotoStack";
import { useRouter } from "next/navigation";

export default function TentangPage() {
  const router = useRouter();
  const [typedText, setTypedText] = useState("");
  const [showImage, setShowImage] = useState(false);
  const [showMarquee, setShowMarquee] = useState(false);
  const [hoveredIcon, setHoveredIcon] = useState<number | null>(null);

  const fullText = "About Us";
  const toggleIcon = (icon: number) => {
    setHoveredIcon((current) => current === icon ? null : icon);
  };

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

      {/* Three Massive Sections */}

      {/* Big Section 1 */}
      <section className="defer-render relative z-20 bg-white pt-24 lg:pt-48 min-h-[85vh] lg:min-h-[120vh] flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] bg-gradient-to-tl from-blue-400/50 to-yellow-400/50 blur-[80px] rounded-full -translate-x-1/8 -translate-y-1/8"></div>
          <div className="absolute bottom-0 right-0 w-[65vw] max-w-[650px] flex justify-center items-center z-10">
            <img
              src="/assets/images/about/minibg1-lite.webp"
              alt="Mini Background 1"
              width={900}
              height={673}
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain object-right-bottom [mask-image:linear-gradient(to_left,black_60%,transparent_100%)]"
            />
          </div>
        </div>
        <div className="w-full max-w-7xl px-5 sm:px-8 lg:px-12 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 flex-grow relative z-10 pb-64 lg:pb-0 lg:-translate-y-[15%]">
          <div className="flex flex-col items-center justify-center pb-10 lg:pb-32 relative order-2 lg:order-1">
            <div className="absolute top-[35%] -right-[20%] w-[600px] h-[600px] bg-cyan-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <div className="absolute top-[60%] -left-[20%] w-[700px] h-[700px] bg-orange-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <AboutPhotoStack
              image1="/assets/images/about/1.webp"
              image2="/assets/images/about/2.webp"
              alt1="About 1"
              alt2="About 2"
              rotation1="-rotate-6"
              rotation2="rotate-6"
            />
          </div>
          <div className="flex flex-col justify-center pb-16 lg:pb-0 lg:-translate-y-[34%] order-1 lg:order-2">
            <h2 className="font-serif italic text-4xl lg:text-5xl text-neutral-900 mb-8">
              Who Are <span className="font-bold">We</span>
            </h2>
            <p className="text-justify text-neutral-700 text-sm md:text-lg leading-relaxed">
              Ikastara Semarang adalah wadah berkumpulnya para alumni SMA Taruna Nusantara yang berdomisili atau sedang menempuh pendidikan di kota Semarang. Kami hadir sebagai keluarga kedua, tempat berbagi cerita, pengalaman, dan membangun relasi yang kuat. Lebih dari sekadar komunitas, Ikastara Semarang berkomitmen untuk saling mendukung dan memberikan kontribusi positif bagi anggota dan lingkungan sekitar, dengan menjunjung tinggi nilai-nilai persaudaraan dan kebersamaan yang telah tertanam sejak masa pendidikan.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[5vh] md:h-[35vh] bg-gradient-to-t from-white/50 md:from-white to-transparent z-30 pointer-events-none"></div>
      </section>

      {/* Big Section 2 */}
      <section className="defer-render relative z-20 bg-white pt-16 lg:pt-32 pb-0 min-h-[85vh] lg:min-h-[120vh] flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] bg-gradient-to-tr from-violet-400/50 to-green-400/50 blur-[80px] rounded-full translate-x-1/8 -translate-y-1/8"></div>
          <div className="absolute bottom-0 left-0 w-[75vw] max-w-[750px] flex justify-center items-center z-10">
            <img
              src="/assets/images/about/minibg2.webp"
              alt="Mini Background 2"
              width={1200}
              height={707}
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain object-left-bottom [mask-image:linear-gradient(to_right,black_40%,transparent_85%)]"
            />
          </div>
        </div>
        <div className="w-full max-w-7xl px-5 sm:px-8 lg:px-12 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 flex-grow relative z-10 pb-64 lg:pb-0">
          <div className="flex flex-col justify-center pb-10 lg:pb-0 lg:-translate-y-[20.5%]">
            <h2 className="font-serif text-4xl lg:text-5xl text-neutral-900 mb-12 text-center lg:text-left">
              What They Say <span className="font-bold">About Us</span>
            </h2>
            <TestimonialCarousel />
          </div>
          <div className="flex flex-col items-center justify-center pb-16 lg:pb-32 relative">
            <div className="absolute top-[30%] -left-[25%] w-[700px] h-[700px] bg-purple-400/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <div className="absolute top-[55%] -right-[15%] w-[550px] h-[550px] bg-emerald-300/30 blur-[150px] rounded-full pointer-events-none -z-10"></div>
            <AboutPhotoStack
              image1="/assets/images/about/3.webp"
              image2="/assets/images/about/4.webp"
              alt1="About 3"
              alt2="About 4"
              rotation1="-rotate-6"
              rotation2="rotate-6"
            />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[5vh] md:h-[35vh] bg-gradient-to-t from-white/50 md:from-white to-transparent z-30 pointer-events-none"></div>
      </section>

      {/* Icon Definition Section */}
      <section className="defer-render relative z-20 bg-white pt-16 pb-32 min-h-[85vh] lg:min-h-[127vh] flex flex-col items-center justify-start overflow-hidden">

        {/* minibg3 Natural Container */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          {/* Navy / Dongker Blue Blur Blob */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] bg-gradient-to-t from-slate-900/40 via-blue-800/30 to-sky-300/40 blur-[100px] rounded-full translate-y-1/4"></div>

          {/* Image Container with Natural Fade */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80vw] max-w-[800px] flex justify-center items-end z-10 translate-y-[20%]">
            <img
              src="/assets/images/about/minibg3.webp"
              alt="Mini Background 3"
              width={1100}
              height={733}
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain object-bottom [mask-image:radial-gradient(ellipse_at_bottom,black_30%,transparent_80%)] opacity-90"
            />
          </div>
        </div>

        {/* Seamless White Bottom Fade to blend with next section */}
        <div className="absolute bottom-0 left-0 w-full h-[5vh] md:h-[25vh] bg-gradient-to-t from-white/50 md:from-white to-transparent z-30 pointer-events-none"></div>

        <style>{`
          @keyframes staticFloat {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-3px); }
          }
          .animate-static-float {
            animation: staticFloat 4s ease-in-out infinite;
          }
        `}</style>
        <h2 className="relative z-10 font-serif italic text-4xl lg:text-5xl text-neutral-900 mb-12 text-center">
          <span className="font-bold not-italic">Icon</span> Definition
        </h2>

        <div className="relative z-10 w-full max-w-[90rem] px-5 sm:px-8 lg:px-12 mx-auto flex-grow flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-8 -translate-y-[5vh]">

          {/* Mobile Text (Visible only on small screens) */}
          <div className="flex lg:hidden flex-col items-center justify-center w-full max-w-2xl mb-8 order-last mt-4 z-20 min-h-[80px] p-6 rounded-2xl bg-white/40 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 transition-all duration-300">
            {hoveredIcon === 1 && (
              <div className="text-center animate-fade-in-up">
                <h3 className="font-serif font-bold text-xl mb-3 text-blue-900 tracking-wide">Biru Tua (Dominan)</h3>
                <p className="text-sm text-gray-700 leading-relaxed font-['Times_New_Roman',_Times,_serif]">Melambangkan <strong>keteguhan, loyalitas, dan intelektualitas</strong>. Mencerminkan alumni SMA Taruna Nusantara yang <em>disiplin</em> dan <em>berpikir strategis</em>. Biru identik dengan <strong>kepercayaan dan profesionalisme</strong>.</p>
              </div>
            )}
            {hoveredIcon === 2 && (
              <div className="text-center animate-fade-in-up">
                <h3 className="font-serif font-bold text-xl mb-3 text-gray-500 tracking-wide">Putih</h3>
                <p className="text-sm text-gray-700 leading-relaxed font-['Times_New_Roman',_Times,_serif]">Melambangkan <strong>ketulusan, kejujuran, dan integritas</strong> sebagai fondasi utama. Putih merepresentasikan <em>niat yang bersih</em> dalam menjaga silaturahmi, pengabdian, serta kontribusi kepada masyarakat.</p>
              </div>
            )}
            {hoveredIcon === 3 && (
              <div className="text-center animate-fade-in-up">
                <h3 className="font-serif font-bold text-xl mb-3 text-blue-500 tracking-wide">Gradasi Biru</h3>
                <p className="text-sm text-gray-700 leading-relaxed font-['Times_New_Roman',_Times,_serif]">Menunjukkan <strong>dinamika dan perkembangan</strong>. Alumni terus <em>tumbuh</em> dengan berbagai pengalaman namun tetap kokoh dalam <strong>satu kesatuan nilai</strong>.</p>
              </div>
            )}
            {hoveredIcon === 4 && (
              <div className="text-center animate-fade-in-up">
                <h3 className="font-serif font-bold text-xl mb-3 text-blue-800 tracking-wide">Resemblance</h3>
                <p className="text-sm text-gray-700 leading-relaxed font-['Times_New_Roman',_Times,_serif]">Perpaduan yang mewujudkan figur Ikastara yang <strong>kuat dalam prinsip</strong>, <em>jernih dalam berpikir</em>, dan <strong>tulus dalam bertindak</strong>, menjadikannya <em>terpercaya dan berpengaruh</em>.</p>
              </div>
            )}
            {hoveredIcon === null && (
              <div className="text-center opacity-70">
                <p className="text-sm text-gray-600 font-[Arial,sans-serif]">Klik lingkaran</p>
              </div>
            )}
          </div>

          {/* Desktop Left Text */}
          <div className="hidden lg:flex flex-col gap-24 w-1/4 z-20">
            <div className={`relative group transition-opacity duration-300 ${hoveredIcon === 1 ? 'opacity-100 scale-105' : 'opacity-0 scale-95'}`}>
              <h3 className="font-serif font-bold text-2xl mb-4 text-blue-900 tracking-wide">Biru Tua (Dominan)</h3>
              <p className="text-[1.05rem] text-gray-800 leading-relaxed text-justify font-['Times_New_Roman',_Times,_serif]">Melambangkan <strong>keteguhan, loyalitas, dan intelektualitas</strong>. Mencerminkan alumni SMA Taruna Nusantara yang <em>disiplin</em> dan <em>berpikir strategis</em>. Biru identik dengan <strong>kepercayaan dan profesionalisme</strong>.</p>
            </div>
            <div className={`relative group transition-opacity duration-300 ${hoveredIcon === 2 ? 'opacity-100 scale-105' : 'opacity-0 scale-95'}`}>
              <h3 className="font-serif font-bold text-2xl mb-4 text-gray-500 tracking-wide">Putih</h3>
              <p className="text-[1.05rem] text-gray-800 leading-relaxed text-justify font-['Times_New_Roman',_Times,_serif]">Melambangkan <strong>ketulusan, kejujuran, dan integritas</strong> sebagai fondasi utama. Putih merepresentasikan <em>niat yang bersih</em> dalam menjaga silaturahmi, pengabdian, serta kontribusi kepada masyarakat.</p>
            </div>
          </div>

          {/* Center Logo with Dots */}
          <div className="relative w-full lg:w-1/2 flex justify-center items-center">
            <div className="relative">
              {/* Instruction Text */}
              <div className="hidden lg:block absolute top-[12%] left-[7%] -rotate-[20deg] font-[Arial,sans-serif] text-[#313b45] text-lg z-40 pointer-events-none animate-static-float">
                Arahkan kursor ke <strong>lingkaran<span className="text-[22px] font-bold">!!</span></strong>
              </div>
              <div className="block lg:hidden absolute top-[12%] left-[7%] -rotate-[20deg] font-[Arial,sans-serif] text-[#313b45] text-sm z-40 pointer-events-none animate-static-float">
                Klik pada <strong>lingkaran<span className="text-[22px] font-bold">!</span></strong>
              </div>

              <img
                src="/assets/images/local/loading.webp"
                alt="Icon Definition Loading"
                width={900}
                height={695}
                loading="lazy"
                decoding="async"
                className="w-[32rem] sm:w-[40rem] md:w-[48rem] lg:w-[40rem] xl:w-[48rem] h-auto object-contain drop-shadow-lg transition-transform duration-700"
              />

              {/* Dot 1: Biru Tua (Dominan) */}
              <div
                className="absolute top-[55%] right-[26%] w-6 h-6 sm:w-8 sm:h-8 bg-blue-900/60 rounded-full border-2 border-white/80 animate-pulse shadow-[0_0_15px_rgba(30,58,138,0.5)] cursor-pointer hover:bg-blue-900/90 hover:scale-125 transition-all z-30"
                onMouseEnter={() => setHoveredIcon(1)}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => toggleIcon(1)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleIcon(1);
                }}
                role="button"
                tabIndex={0}
                aria-label="Tampilkan arti biru tua"
              ></div>

              {/* Dot 2: Putih */}
              <div
                className="absolute bottom-[35%] left-[30%] w-6 h-6 sm:w-8 sm:h-8 bg-white/70 rounded-full border-2 border-gray-300/80 animate-pulse shadow-[0_0_15px_rgba(255,255,255,0.8)] cursor-pointer hover:bg-white/100 hover:scale-125 transition-all z-30"
                style={{ animationDelay: '0.5s' }}
                onMouseEnter={() => setHoveredIcon(2)}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => toggleIcon(2)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleIcon(2);
                }}
                role="button"
                tabIndex={0}
                aria-label="Tampilkan arti putih"
              ></div>

              {/* Dot 3: Gradasi Biru */}
              <div
                className="absolute top-[30%] left-[48%] w-6 h-6 sm:w-8 sm:h-8 bg-blue-500/60 rounded-full border-2 border-white/80 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)] cursor-pointer hover:bg-blue-500/90 hover:scale-125 transition-all z-30"
                style={{ animationDelay: '1s' }}
                onMouseEnter={() => setHoveredIcon(3)}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => toggleIcon(3)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleIcon(3);
                }}
                role="button"
                tabIndex={0}
                aria-label="Tampilkan arti gradasi biru"
              ></div>

              {/* Dot 4: Perpaduan (Resemblance) */}
              <div
                className="absolute bottom-[22%] left-[50%] -translate-x-1/2 w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-900/60 to-white/60 rounded-full border-2 border-blue-300/80 animate-pulse shadow-[0_0_15px_rgba(147,197,253,0.5)] cursor-pointer hover:scale-125 transition-all z-30"
                style={{ animationDelay: '1.5s' }}
                onMouseEnter={() => setHoveredIcon(4)}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => toggleIcon(4)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") toggleIcon(4);
                }}
                role="button"
                tabIndex={0}
                aria-label="Tampilkan arti perpaduan warna"
              ></div>
            </div>
          </div>

          {/* Desktop Right Text */}
          <div className="hidden lg:flex flex-col gap-24 w-1/4 z-20">
            <div className={`relative group transition-opacity duration-300 ${hoveredIcon === 3 ? 'opacity-100 scale-105' : 'opacity-0 scale-95'}`}>
              <h3 className="font-serif font-bold text-2xl mb-4 text-blue-500 tracking-wide">Gradasi Biru</h3>
              <p className="text-[1.05rem] text-gray-800 leading-relaxed text-justify font-['Times_New_Roman',_Times,_serif]">Menunjukkan <strong>dinamika dan perkembangan</strong>. Alumni terus <em>tumbuh</em> dengan berbagai pengalaman namun tetap kokoh dalam <strong>satu kesatuan nilai</strong>.</p>
            </div>
            <div className={`relative group transition-opacity duration-300 ${hoveredIcon === 4 ? 'opacity-100 scale-105' : 'opacity-0 scale-95'}`}>
              <h3 className="font-serif font-bold text-2xl mb-4 text-blue-800 tracking-wide">Resemblance</h3>
              <p className="text-[1.05rem] text-gray-800 leading-relaxed text-justify font-['Times_New_Roman',_Times,_serif]">Perpaduan yang mewujudkan figur Ikastara yang <strong>kuat dalam prinsip</strong>, <em>jernih dalam berpikir</em>, dan <strong>tulus dalam bertindak</strong>, menjadikannya <em>terpercaya dan berpengaruh</em>.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Big Section 3 */}
      <section className="defer-render relative z-20 bg-white pt-16 pb-16 lg:pb-32 min-h-[70vh] lg:min-h-[96vh] flex flex-col items-center justify-start overflow-hidden">
        {/* Background Question Marks */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <span className="absolute top-[27%] md:top-16 left-[5%] md:left-[15%] text-black/80 font-black text-[4rem] md:text-[10rem] rotate-[12deg] select-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]" style={{ fontFamily: 'Arial, sans-serif' }}>?</span>
          <span className="absolute top-[28%] md:top-[35%] right-[12%] md:right-[10%] text-black/80 font-black text-[4rem] md:text-[10rem] -rotate-[18deg] select-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]" style={{ fontFamily: 'Arial, sans-serif' }}>?</span>
          <span className="hidden md:inline-block absolute bottom-[22%] md:bottom-[40%] left-[10%] md:left-[8%] text-black/80 font-black text-[4rem] md:text-[10rem] rotate-[22deg] select-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]" style={{ fontFamily: 'Arial, sans-serif' }}>?</span>
          <span className="hidden md:inline-block absolute bottom-[5%] md:bottom-12 right-[15%] md:right-[20%] text-black/80 font-black text-[4rem] md:text-[10rem] -rotate-[10deg] select-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]" style={{ fontFamily: 'Arial, sans-serif' }}>?</span>
        </div>

        <h2 className="relative z-10 font-serif italic text-4xl lg:text-5xl text-neutral-900 mb-16 text-center">
          Frequently Asked <span className="font-bold not-italic">Questions</span>
        </h2>

        <div className="relative z-10 w-full max-w-4xl px-5 sm:px-8 lg:px-12 mx-auto flex justify-center mb-2">
          <div className="relative group w-[54%] cursor-pointer">
            {/* Stack Tile 1 (Bottom) */}
            <div className="absolute inset-0 bg-white rounded-xl shadow-lg border border-gray-200 transform -rotate-[5deg] translate-x-[-4%] translate-y-[3%] transition-all duration-500 group-hover:-rotate-[12deg] group-hover:translate-x-[-10%] group-hover:translate-y-[6%] group-hover:shadow-2xl z-0"></div>
            {/* Stack Tile 2 (Middle) */}
            <div className="absolute inset-0 bg-white rounded-xl shadow-lg border border-gray-200 transform rotate-[4deg] translate-x-[4%] translate-y-[3%] transition-all duration-500 group-hover:rotate-[10deg] group-hover:translate-x-[8%] group-hover:translate-y-[8%] group-hover:shadow-2xl z-10"></div>
            {/* Stack Tile 3 (Top) */}
            <div className="absolute inset-0 bg-white rounded-xl shadow-lg border border-gray-200 transform -rotate-[2deg] translate-x-[1%] translate-y-[-2%] transition-all duration-500 group-hover:-rotate-[5deg] group-hover:translate-x-[3%] group-hover:translate-y-[-5%] group-hover:shadow-2xl z-20"></div>

            {/* Main Image */}
            <img
              src="/assets/images/about/5.webp"
              alt="About 5"
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="relative w-full h-auto rounded-xl shadow-xl border border-gray-100 object-cover transition-all duration-500 group-hover:scale-[1.05] group-hover:-translate-y-3 group-hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] z-30"
            />
          </div>
        </div>

        <div className="relative z-10 w-full">
          <FAQCarousel />
        </div>
      </section>
    </main>
  );
}
