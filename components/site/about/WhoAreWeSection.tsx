import AboutPhotoStack from "@/components/site/AboutPhotoStack";

export function WhoAreWeSection() {
  return (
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
  );
}
