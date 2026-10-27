"use client";

import { useEffect, useRef, useState } from "react";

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

const PENGURUS: {
  id: string;
  src: string;
  role: string;
  name: string;
  description: React.ReactNode;
}[] = [
  {
    id: "bonita",
    src: "/assets/images/pengurus/bonita1.webp",
    role: "Ketua",
    name: "Bonita Bernadeth Manurung",
    description: <><b>Bonita Bernadeth Manurung</b> atau akrab disapa <b>Bonita</b>, merupakan mahasiswa <i>Ilmu Pemerintahan Universitas Diponegoro (UNDIP)</i> angkatan <b>TN 32</b> yang berasal dari <b>Bengkulu</b>. Dengan semangat belajar dan kepemimpinan, Bonita aktif berkontribusi dalam berbagai kegiatan organisasi serta pengembangan diri.</>
  },
  {
    id: "melati",
    src: "/assets/images/pengurus/melati1.webp",
    role: "Sekretaris",
    name: "Melati Citra",
    description: <><b>Melati Citra Sakinatunisa</b>, atau akrab disapa <b>Melati</b>, merupakan mahasiswa <i>Fakultas Kedokteran Universitas Diponegoro (FK UNDIP)</i> angkatan <b>TN 31</b> yang berasal dari <b>Rembang</b>. Saat ini, Melati mengemban amanah sebagai <b>Sekretaris IKASTARA Semarang</b>, dengan komitmen untuk menjaga administrasi organisasi agar berjalan secara <i>rapi, sistematis, dan efektif</i>.</>
  },
  {
    id: "dinda",
    src: "/assets/images/pengurus/dinda1.webp",
    role: "Bendahara",
    name: "Dinda Aisha",
    description: <><b>Dinda Aisha Khairani</b>, atau akrab disapa <b>Dinda</b>, merupakan mahasiswa <i>Akuntansi Universitas Diponegoro (UNDIP)</i> angkatan <b>TN 32</b> yang berasal dari <b>Tegal</b>. Saat ini, Dinda mengemban amanah sebagai <b>Bendahara IKASTARA Semarang</b>. Dengan ketelitian, rasa tanggung jawab, dan dedikasi yang tinggi, ia berkomitmen mengelola keuangan organisasi secara <i>transparan, akuntabel, dan profesional</i>.</>
  }
];

export function PhotoPile() {
  const [cards, setCards] = useState(PENGURUS);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const rotationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (rotationTimeout.current) {
      clearTimeout(rotationTimeout.current);
    }
  }, []);

  const handleNext = () => {
    if (animatingId) return; // Prevent clicking while animating

    const topCard = cards[0];
    setAnimatingId(topCard.id);

    // After animation out (700ms), shift array and clear animating state
    rotationTimeout.current = setTimeout(() => {
      setCards((prev) => {
        const newCards = [...prev];
        const first = newCards.shift();
        if (first) newCards.push(first);
        return newCards;
      });
      setAnimatingId(null);
      rotationTimeout.current = null;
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
              {topCard.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
