"use client";

import { useState, useEffect } from "react";

function TypewriterName({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");
  
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 60);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="animate-pulse border-r-4 border-white ml-1"></span>
      )}
    </span>
  );
}

const PENGURUS = [
  {
    id: "bonita",
    src: "/assets/images/pengurus/bonita1.webp",
    role: "Ketua",
    name: "Bonita Bernadeth Manurung",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
  },
  {
    id: "melati",
    src: "/assets/images/pengurus/melati1.webp",
    role: "Sekretaris",
    name: "Melati Citra",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
  },
  {
    id: "dinda",
    src: "/assets/images/pengurus/dinda1.webp",
    role: "Bendahara",
    name: "Dinda Aisha",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
  }
];

export function PhotoPile() {
  const [cards, setCards] = useState(PENGURUS);
  const [animatingId, setAnimatingId] = useState<string | null>(null);

  const handleNext = () => {
    if (animatingId) return; // Prevent clicking while animating

    const topCard = cards[0];
    setAnimatingId(topCard.id);

    // After animation out (700ms), shift array and clear animating state
    setTimeout(() => {
      setCards((prev) => {
        const newCards = [...prev];
        const first = newCards.shift();
        if (first) newCards.push(first);
        return newCards;
      });
      setAnimatingId(null);
    }, 700);
  };

  const topCard = cards[0];

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-12 items-center">
      {/* Left side: Photo Pile */}
      <div 
        className="relative mx-auto aspect-[3/4] h-96 sm:h-[450px] w-full max-w-sm cursor-pointer select-none"
        onClick={handleNext}
      >
        {cards.map((card, index) => {
          const reverseIndex = cards.length - 1 - index;
          const actualCard = cards[reverseIndex];
          const isAnimatingOut = animatingId === actualCard.id;
          
          let transform = "";
          let zIndex = 0;
          let opacity = 1;
          
          if (isAnimatingOut) {
            transform = "translate(-80%, -20px) rotate(-15deg)";
            zIndex = 40;
            opacity = 0;
          } else if (reverseIndex === 0) {
            transform = "translate(0, 0) rotate(0deg)";
            zIndex = 30;
            opacity = 1;
          } else if (reverseIndex === 1) {
            transform = "translate(-20px, 10px) rotate(-4deg)";
            zIndex = 20;
            opacity = 0.85;
          } else if (reverseIndex === 2) {
            transform = "translate(-40px, 20px) rotate(-8deg)";
            zIndex = 10;
            opacity = 0.7;
          }

          return (
            <img
              key={actualCard.id}
              src={actualCard.src}
              alt={actualCard.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full rounded-xl object-cover shadow-2xl transition-all duration-700 ease-in-out"
              style={{ 
                transform,
                zIndex,
                opacity
              }}
            />
          );
        })}
      </div>

      {/* Right side: Paragraph Info */}
      <div className="relative w-full lg:pl-10 py-8 max-w-xl mx-auto">
        <div 
          className="relative flex flex-col justify-center space-y-5 text-white p-8 md:p-10 rounded-2xl bg-black/30 shadow-lg"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          {/* Subtle Dynamic Blob (Safe CSS) */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-gradient-to-br from-transparent via-white/[0.03] to-transparent animate-spin" style={{ animationDuration: '15s' }}></div>
          </div>
          
          <div className="relative z-10">
            <h2 className="text-4xl font-bold min-h-[48px] flex items-center mb-5 mt-2">
              <TypewriterName text={topCard.name} />
            </h2>
            <p className="text-justify leading-relaxed text-white/95 text-lg">
              Menjabat sebagai <strong className="font-bold">{topCard.role}</strong>, {topCard.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
