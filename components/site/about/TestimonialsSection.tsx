import AboutPhotoStack from "@/components/site/AboutPhotoStack";
import TestimonialCarousel from "./TestimonialCarousel";

export function TestimonialsSection() {
  return (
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
  );
}
