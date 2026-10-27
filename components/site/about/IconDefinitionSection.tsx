"use client";

import { useState } from "react";

export function IconDefinitionSection() {
  const [hoveredIcon, setHoveredIcon] = useState<number | null>(null);
  const toggleIcon = (icon: number) => {
    setHoveredIcon((current) => current === icon ? null : icon);
  };

  return (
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
  );
}
