import FAQCarousel from "./FAQCarousel";

export function FAQSection() {
  return (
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
  );
}
