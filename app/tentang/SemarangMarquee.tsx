"use client";

import { useEffect, useState } from "react";

const rawWords = [
  "Gajahmungkur", "Lawang Sewu", "Bonita", "Iya po?", 
  "Ikastarun", "Semarang-ers", "Taruna", "Diponegoro", 
  "Simpang Lima", "Tugu Muda", "Lumpia"
];

const colors = [
  "text-red-500", "text-yellow-500", "text-black", 
  "text-orange-500", "text-cyan-500"
];

export default function SemarangMarquee({ show }: { show: boolean }) {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    // Generate only on client side to prevent hydration mismatch
    const generatedRows = Array.from({ length: 4 }).map(() => {
      // 40 random words per row
      return Array.from({ length: 40 }).map(() => {
        const word = rawWords[Math.floor(Math.random() * rawWords.length)];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        // Medium horizontal margins (12rem to 32rem)
        const margins = ['mr-[12rem]', 'mr-[16rem]', 'mr-[24rem]', 'mr-[32rem]'];
        const marginClass = margins[Math.floor(Math.random() * margins.length)];
        
        // Random opacity for a more textured, chaotic feel
        const opacities = ['opacity-50', 'opacity-70', 'opacity-90', 'opacity-100'];
        const opacityClass = opacities[Math.floor(Math.random() * opacities.length)];
        
        return { word, color, marginClass, opacityClass };
      });
    });
    setRows(generatedRows);
  }, []);

  // Absolutely prevent any residual rendering by returning empty div until show is true
  if (!show || rows.length === 0) {
    return <div className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />;
  }

  const renderWord = (word: string) => {
    if (word === "Ikastarun") {
      return <>Ikasta<span className="italic">run</span></>;
    }
    if (word === "Semarang-ers") {
      return <>Semarang-<span className="italic">ers</span></>;
    }
    return word;
  };

  return (
    <div 
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none flex flex-col justify-evenly"
      style={{ 
        zIndex: 0, 
        opacity: 0,
        animation: 'smoothFadeIn 2.5s ease-in-out forwards'
      }}
    >
      <style>{`
        @keyframes smoothFadeIn {
          0% { opacity: 0; }
          100% { opacity: 0.9; }
        }
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scroll-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-scroll-left {
          animation: scroll-left 200s linear infinite;
        }
        .animate-scroll-right {
          animation: scroll-right 200s linear infinite;
        }
      `}</style>
      
      {rows.map((row, i) => {
        const isLeft = i % 2 === 0;
        return (
          <div 
            key={i} 
            className={`flex w-max px-12 ${isLeft ? 'animate-scroll-left' : 'animate-scroll-right'}`}
          >
            {/* Original Sequence */}
            {row.map((item: any, j: number) => (
              <span 
                key={j} 
                className={`font-serif font-bold text-sm md:text-base lg:text-lg whitespace-nowrap drop-shadow-sm ${item.color} ${item.marginClass} ${item.opacityClass}`}
              >
                {renderWord(item.word)}
              </span>
            ))}
            {/* Duplicated Sequence for Infinite Effect */}
            {row.map((item: any, j: number) => (
              <span 
                key={`dup-${j}`} 
                className={`font-serif font-bold text-sm md:text-base lg:text-lg whitespace-nowrap drop-shadow-sm ${item.color} ${item.marginClass} ${item.opacityClass}`}
              >
                {renderWord(item.word)}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
