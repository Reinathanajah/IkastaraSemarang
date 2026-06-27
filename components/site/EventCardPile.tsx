"use client";
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import type { EventCard } from "@/lib/types";

type EventCardPileProps = {
  cards: EventCard[];
};

const comingSoonCard: EventCard = {
  img: "/assets/images/events/dragon3.webp",
  title: "Coming Soon!"
};

function TypewriterText({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimeout);
  }, [delay, text]);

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
        <span className="animate-pulse border-r-[3px] border-neutral-400 ml-1 inline-block h-[0.8em] align-baseline"></span>
      )}
    </span>
  );
}

export function EventCardPile({ cards }: EventCardPileProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEvIndex, setCurrentEvIndex] = useState(0);
  const [isMobileActionsOpen, setIsMobileActionsOpen] = useState(false);
  const [isTouchLike, setIsTouchLike] = useState(false);
  const [timeLeft, setTimeLeft] = useState("3d 00:00:00");
  const safeCards = useMemo(() => [...cards, comingSoonCard], [cards]);
  const safeEvImages = safeCards[activeIndex]?.carouselImages && safeCards[activeIndex].carouselImages!.length > 0
    ? safeCards[activeIndex].carouselImages!
    : ["/assets/images/events/ev1.webp"];

  useEffect(() => {
    const card = safeCards[activeIndex];
    if (!card || !card.countdown || !card.eventDate) {
      setTimeLeft("");
      return;
    }

    const targetDate = new Date(card.eventDate).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        setTimeLeft("EXPIRED");
        clearInterval(interval);
      } else {
        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${d}d ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeIndex, safeCards]);

  const nextCard = () => { setActiveIndex((prev) => (prev + 1) % safeCards.length); setIsMobileActionsOpen(false); };
  const prevCard = () => { setActiveIndex((prev) => (prev - 1 + safeCards.length) % safeCards.length); setIsMobileActionsOpen(false); };

  useEffect(() => {
    const media = window.matchMedia("(hover: none), (pointer: coarse)");
    const updateTouchMode = () => setIsTouchLike(media.matches || window.innerWidth < 768);
    updateTouchMode();
    window.addEventListener("resize", updateTouchMode);
    media.addEventListener("change", updateTouchMode);
    return () => {
      window.removeEventListener("resize", updateTouchMode);
      media.removeEventListener("change", updateTouchMode);
    };
  }, []);

  // Auto-swipe for modal carousel
  useEffect(() => {
    if (!isModalOpen) return;
    const interval = setInterval(() => {
      setCurrentEvIndex(prev => (prev + 1) % safeEvImages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [isModalOpen, safeEvImages.length]);

  useEffect(() => {
    setActiveIndex((current) => Math.min(current, safeCards.length - 1));
  }, [safeCards.length]);

  // Reset carousel index when modal opens
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      setCurrentEvIndex(0);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  const getCardStyle = (slot: number) => {
    switch(slot) {
      case 0: return "w-[90%] h-[240px] sm:h-[300px] shadow-[0_40px_60px_-20px_rgba(0,0,0,0.3)] transform -rotate-2 z-30 opacity-100 cursor-pointer";
      case 1: return "w-[85%] h-[225px] sm:h-[285px] shadow-[0_30px_50px_-20px_rgba(0,0,0,0.2)] transform rotate-3 -translate-y-2 translate-x-2 z-20 opacity-90";
      case 2: return "w-[80%] h-[210px] sm:h-[270px] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] transform -rotate-6 translate-y-6 translate-x-4 z-10 opacity-70";
      default: return "";
    }
  };

  return (
    <>
    <div className="relative w-full max-w-[675px] flex flex-col items-center justify-center mb-10 md:mb-20">

      {/* Slider Container */}
      <div className="relative w-full h-[375px] sm:h-[450px] flex items-center justify-center">

        {/* Left Arrow */}
        <button
          onClick={prevCard}
          aria-label="Previous event card"
          className="absolute left-[-30px] sm:left-[-20px] md:left-[-10px] lg:left-[-30px] z-40 p-2 text-black hover:opacity-50 transition-opacity"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>

        <div className="relative w-[80%] sm:w-[90%] h-full flex items-center justify-center">
          {safeCards.map((card, i) => {
            const slot = (i - activeIndex + safeCards.length) % safeCards.length;
            const hasCarousel = Boolean(card.carouselImages && card.carouselImages.length > 0);
            return (
              <div
                key={i}
                data-event-card-slot={slot}
                data-event-card-active={slot === 0 && i === activeIndex ? "true" : "false"}
                onClick={() => {
                  if (slot === 0 && i === activeIndex) {
                    if (hasCarousel && !isTouchLike) {
                      setIsModalOpen(true);
                    } else {
                      setIsMobileActionsOpen(!isMobileActionsOpen);
                    }
                  } else {
                    setActiveIndex(i);
                    setIsMobileActionsOpen(false);
                  }
                }}
                className={`absolute bg-white rounded-2xl overflow-hidden flex flex-col items-center justify-center p-6 sm:p-10 transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${getCardStyle(slot)} ${slot === 0 ? 'group/card hover:scale-105' : ''}`}
              >
                 {slot === 0 && (
                   <div
                     className="absolute top-4 left-6 text-red-600 font-bold -rotate-[15deg] leading-none pointer-events-none z-50 text-xl sm:text-2xl uppercase tracking-widest drop-shadow-sm"
                     style={{ fontFamily: 'Arial, sans-serif' }}
                   >
                     TAP<br/>ME!
                   </div>
                 )}
                  {/* Card Image */}
                  <img
                    src={card.img}
                    alt={`Dragon Emblem ${i+1}`}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-contain pointer-events-none transition-opacity duration-300 ${
                      slot === 0 && i === activeIndex
                        ? hasCarousel
                          ? isMobileActionsOpen ? 'opacity-0' : ''
                          : isMobileActionsOpen ? 'opacity-0' : 'group-hover/card:opacity-0'
                        : ''
                    }`}
                    style={{ transform: i === 0 ? 'scale(1.35)' : 'none' }}
                  />
                  {slot === 0 && i === activeIndex && (
                    <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 ${isMobileActionsOpen ? 'opacity-100' : hasCarousel ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover/card:opacity-100'}`} style={{ fontFamily: '"Arial Black", Arial, sans-serif' }}>
                      {(() => {
                        let isOpen = false;
                        if (card.registrationStart && card.registrationEnd) {
                          const now = new Date();
                          const start = new Date(card.registrationStart);
                          const end = new Date(card.registrationEnd);
                          end.setHours(23, 59, 59, 999);
                          if (now >= start && now <= end) isOpen = true;
                        }

                        return (
                          <>
                            {!isOpen && !hasCarousel && (
                              <img src="/assets/images/local/favicon.webp" alt="Logo" className="w-16 h-16 sm:w-24 sm:h-24 mb-4 object-contain drop-shadow-lg" />
                            )}

                            {hasCarousel && !isOpen && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setIsModalOpen(true);
                                }}
                                className="text-xl sm:text-3xl text-black tracking-tight text-center px-4 leading-tight transition-transform hover:scale-105"
                              >
                                VIEW DETAILS
                              </button>
                            )}

                            {isOpen && (
                              <>
                                {(() => {
                                  const encodedMsg = encodeURIComponent(`Halo, maaf mengganggu, saya ingin bertanya mengenai Event ${card.title}`);
                                  return (
                                    <>
                                      <span className="text-2xl sm:text-3xl md:text-4xl text-black tracking-tight text-center px-4 leading-tight mb-4">REGISTER NOW!</span>
                              <div className={`flex gap-4 md:gap-6 absolute transition-all duration-500 ease-out delay-100 items-center ${isMobileActionsOpen ? 'bottom-6 md:bottom-10' : 'bottom-[-60px] group-hover/card:bottom-6 md:group-hover/card:bottom-10'}`}>
                                {/* WA */}
                                <a
                                  href={`https://wa.me/62895639002749?text=${encodedMsg}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(event) => event.stopPropagation()}
                                  className="relative w-10 h-10 md:w-12 md:h-12 group/wa cursor-pointer hover:scale-110 transition-transform"
                                >
                                  <img src="/assets/images/events/waev.webp" alt="WhatsApp" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300 group-hover/wa:opacity-0" />
                                  <img src="/assets/images/events/waev2.webp" alt="WhatsApp Hover" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300 opacity-0 group-hover/wa:opacity-100" />
                                  {/* Tooltip */}
                                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-black text-xs rounded shadow opacity-0 group-hover/wa:opacity-100 transition-opacity whitespace-nowrap pointer-events-none" style={{ fontFamily: 'Arial, sans-serif' }}>
                                    Message via WA
                                  </div>
                                </a>
                                {/* IG */}
                                <a
                                  href="https://instagram.com/ikastarasemarangraya"
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(event) => event.stopPropagation()}
                                  className="relative w-[50px] h-[50px] md:w-[60px] md:h-[60px] group/ig cursor-pointer hover:scale-110 transition-transform"
                                >
                                  <img src="/assets/images/events/igev.webp" alt="Instagram" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-contain rounded-xl transition-opacity duration-300 group-hover/ig:opacity-0" />
                                  <img src="/assets/images/events/igev2.webp" alt="Instagram Hover" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-contain rounded-xl transition-opacity duration-300 opacity-0 group-hover/ig:opacity-100" />
                                  {/* Tooltip */}
                                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-black text-xs rounded shadow opacity-0 group-hover/ig:opacity-100 transition-opacity whitespace-nowrap pointer-events-none" style={{ fontFamily: 'Arial, sans-serif' }}>
                                    DM us on IG
                                  </div>
                                </a>
                                {/* Arrow (Form Link) */}
                                {card.formUrl && (
                                  <a
                                    href={card.formUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(event) => event.stopPropagation()}
                                    className="relative w-10 h-10 md:w-12 md:h-12 group/arrow cursor-pointer hover:scale-110 transition-transform flex items-center justify-center text-black hover:text-red-600 drop-shadow-md"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                                      <path d="M4 10h10V4l8 8-8 8v-6H4z" />
                                    </svg>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-black text-xs rounded shadow opacity-0 group-hover/arrow:opacity-100 transition-opacity whitespace-nowrap pointer-events-none" style={{ fontFamily: 'Arial, sans-serif' }}>
                                      Register here
                                    </div>
                                    </a>
                                )}
                                {hasCarousel && (
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      setIsModalOpen(true);
                                    }}
                                    className="relative w-10 h-10 md:w-12 md:h-12 group/details cursor-pointer hover:scale-110 transition-transform flex items-center justify-center text-black hover:text-red-600 drop-shadow-md"
                                    aria-label="View event details"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                                      <path d="M12 5c5.25 0 9.27 4.41 10.58 6.08a1.47 1.47 0 0 1 0 1.84C21.27 14.59 17.25 19 12 19S2.73 14.59 1.42 12.92a1.47 1.47 0 0 1 0-1.84C2.73 9.41 6.75 5 12 5Zm0 3.25A3.75 3.75 0 1 0 12 15.75 3.75 3.75 0 0 0 12 8.25Zm0 1.8a1.95 1.95 0 1 1 0 3.9 1.95 1.95 0 0 1 0-3.9Z" />
                                    </svg>
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-white text-black text-xs rounded shadow opacity-0 group-hover/details:opacity-100 transition-opacity whitespace-nowrap pointer-events-none" style={{ fontFamily: 'Arial, sans-serif' }}>
                                      View details
                                    </div>
                                  </button>
                                )}
                              </div>
                                    </>
                                  );
                                })()}
                              </>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
              </div>
            );
          })}
        </div>

        {/* Right Arrow */}
        <button
          onClick={nextCard}
          aria-label="Next event card"
          className="absolute right-[-30px] sm:right-[-20px] md:right-[-10px] lg:right-[-30px] z-40 p-2 text-black hover:opacity-50 transition-opacity"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      {/* Dynamic Title */}
      <div
        className="mt-6 text-center text-neutral-600 -translate-y-[45%]"
        style={{ fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}
      >
        <span className="text-xs sm:text-sm md:text-lg min-h-[30px] flex items-center justify-center flex-wrap gap-x-2">
          <TypewriterText key={activeIndex} text={safeCards[activeIndex].title} delay={100} />
        </span>

        {(() => {
           let isRegOpen = false;
           const card = safeCards[activeIndex];
           if (card.registrationStart && card.registrationEnd) {
             const now = new Date();
             const start = new Date(card.registrationStart);
             const end = new Date(card.registrationEnd);
             end.setHours(23, 59, 59, 999);
             if (now >= start && now <= end) isRegOpen = true;
           }
           const hasRegDates = card.registrationStart && card.registrationEnd;

           return (
             <div className="flex flex-col items-center">
               {card.eventDate && (
                 <div className="text-xs sm:text-sm mt-1 text-black/60 font-normal">
                   Event Date: {new Date(card.eventDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                 </div>
               )}

               {hasRegDates && (
                 <div className="mt-1 flex flex-col items-center justify-center">
                   <div
                     className={`text-xs sm:text-sm font-normal ${isRegOpen ? 'text-green-600' : 'text-red-500'}`}
                     style={{ fontFamily: 'Arial, sans-serif' }}
                   >
                     {isRegOpen ? 'Registration Open' : 'Registration Closed'}
                   </div>

                   {isRegOpen && card.countdown && timeLeft && (
                     <div
                       className="text-xs sm:text-sm text-red-500 mt-1 flex items-center justify-center gap-1 font-bold"
                       style={{ fontFamily: 'Arial, sans-serif' }}
                     >
                       <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                       <span>{timeLeft}</span>
                     </div>
                   )}
                 </div>
               )}
             </div>
           );
        })()}
      </div>

    </div>

    {/* Pop-out Modal - Rendered via Portal to escape stacking context */}
    {isModalOpen && typeof document !== "undefined" && createPortal(
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/50 backdrop-blur-md" style={{ animation: 'fade-in-overlay 3s ease-out forwards' }}>
        <style>{`
          @keyframes fade-in-overlay {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes pop-in-whirl {
            from { opacity: 0; transform: scale(0.5) rotate(-180deg); }
            to { opacity: 1; transform: scale(1) rotate(0deg); }
          }
          @keyframes gentle-fade {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
        {/* Close button (Top Right) */}
        <button
          onClick={() => setIsModalOpen(false)}
          aria-label="Close event details"
          className="absolute top-6 right-6 md:top-10 md:right-10 z-[110] text-white/80 hover:text-black bg-white/10 hover:bg-white rounded-full p-2 transition-all duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>

        {/* Carousel Container */}
        <div className="relative w-full max-w-lg aspect-video rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)]" style={{ animation: 'pop-in-whirl 1s cubic-bezier(0.25, 1, 0.5, 1) forwards' }}>
          <div
            className="flex w-full h-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentEvIndex * 100}%)` }}
          >
            {safeEvImages.map(src => (
              <img
                key={src}
                src={src}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover flex-shrink-0"
                alt="Event Highlight"
              />
            ))}
          </div>
        </div>

        {/* Arial White Yapping (Gentle Fade in) */}
        <div className="mt-6 text-center max-w-lg px-4 text-white min-h-[60px]" style={{ fontFamily: 'Arial, sans-serif', animation: 'gentle-fade 1.5s ease-out 1s forwards', opacity: 0 }}>
          <p className="text-xs md:text-sm leading-relaxed drop-shadow-md text-white/90">
            {safeCards[activeIndex].description || "Bukber Ikastara Semarang 2025 was a joyous evening of nostalgia and endless laughter. A true testament to our unbreakable bond."}
          </p>
        </div>

      </div>,
      document.body
    )}
    </>
  );
}
