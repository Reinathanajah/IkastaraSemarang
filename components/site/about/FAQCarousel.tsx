"use client";

import { useState, useEffect } from "react";

type Segment = {
  type: "text" | "italic";
  content: string;
};

type FAQ = {
  question: Segment[];
  answer: string;
};

const faqs: FAQ[] = [
  {
    question: [{ type: "text", content: "Siapa saja yang dapat bergabung dengan Ikastara Semarang?" }],
    answer: "Seluruh alumni SMA Taruna Nusantara yang berdomisili atau berkegiatan di Semarang."
  },
  {
    question: [{ type: "text", content: "Apa tujuan utama dari komunitas Ikastara Semarang?" }],
    answer: "Menjaga silaturahmi, memperkuat persaudaraan, dan memberikan kontribusi positif."
  },
  {
    question: [
      { type: "text", content: "Bagaimana cara " },
      { type: "italic", content: "berpartisipasi" },
      { type: "text", content: " dalam kegiatan Ikastara Semarang?" }
    ],
    answer: "Melalui pendaftaran resmi pada setiap acara yang diselenggarakan pengurus."
  },
  {
    question: [{ type: "text", content: "Apakah terdapat kewajiban finansial bagi setiap anggota?" }],
    answer: "Tidak ada iuran wajib, partisipasi anggota bersifat sepenuhnya sukarela."
  },
  {
    question: [{ type: "text", content: "Di mana pusat informasi resmi kegiatan Ikastara Semarang?" }],
    answer: "Seluruh informasi kegiatan dapat diakses langsung melalui situs web ini."
  }
];

export default function FAQCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedChars, setTypedChars] = useState(0);

  useEffect(() => {
    // Slower interval: 8 seconds per slide
    const slideInterval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % faqs.length);
      setTypedChars(0);
    }, 8000);

    return () => clearInterval(slideInterval);
  }, []);

  useEffect(() => {
    const currentFAQ = faqs[currentIndex];
    const totalLength = currentFAQ.question.reduce((acc, seg) => acc + seg.content.length, 0);

    if (typedChars >= totalLength) return;

    const typingTimer = setTimeout(() => {
      setTypedChars(prev => prev + 1);
    }, 40); // 40ms per character

    return () => clearTimeout(typingTimer);
  }, [currentIndex, typedChars]);

  const renderTypedText = (segments: Segment[], currentCount: number) => {
    let charCount = 0;
    return segments.map((seg, i) => {
      if (charCount >= currentCount) return null;
      const remaining = currentCount - charCount;
      const textToShow = seg.content.substring(0, remaining);
      charCount += seg.content.length;
      
      if (seg.type === "italic") {
        return <i key={i} className="italic">{textToShow}</i>;
      }
      return <span key={i}>{textToShow}</span>;
    });
  };

  const faq = faqs[currentIndex];
  const totalLength = faq.question.reduce((acc, seg) => acc + seg.content.length, 0);
  const isQuestionFinished = typedChars >= totalLength;

  return (
    <div className="w-full mx-auto overflow-visible relative flex items-center justify-center pb-8 mt-6">
      <style>{`
        @keyframes rollInFront {
          0% {
            opacity: 0;
            transform: scale(0.8) translateY(60px) perspective(1000px) rotateX(-15deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0) perspective(1000px) rotateX(0deg);
          }
        }
        .animate-roll {
          animation: rollInFront 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      
      <div key={currentIndex} className="animate-roll flex flex-col items-center w-full relative h-full justify-center">
        <p className="text-neutral-800 text-base md:text-lg lg:text-2xl leading-snug text-center font-serif mb-2">
          "{renderTypedText(faq.question, typedChars)}"
        </p>
        
        <div 
          className={`text-red-600 font-bold text-lg md:text-2xl lg:text-3xl drop-shadow-sm -rotate-[4deg] md:-rotate-[6deg] translate-x-0 md:-translate-x-[10%] w-[95%] md:w-[70%] max-w-2xl text-center mt-6 bg-white/70 backdrop-blur-md p-5 sm:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/60 transition-opacity duration-1000 ease-in delay-300 ${isQuestionFinished ? 'opacity-100' : 'opacity-0'}`}
          style={{ fontFamily: '"Times New Roman", Times, serif', lineHeight: '1.4' }}
        >
          {faq.answer}
        </div>
      </div>
    </div>
  );
}
