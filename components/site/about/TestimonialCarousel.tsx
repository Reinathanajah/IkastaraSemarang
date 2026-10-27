"use client";

import { useState, useEffect } from "react";

type Segment = {
  type: "text" | "italic";
  content: string;
};

type Testimonial = {
  text: Segment[];
  name: string;
};

const testimonials: Testimonial[] = [
  {
    text: [
      { type: "text", content: "Seru banget dan bangga banget bisa jadi " },
      { type: "italic", content: "part" },
      { type: "text", content: " dari Ikastara Semarang. Jaya selalu!" }
    ],
    name: "Nayla Adzra Latisha Zega"
  },
  {
    text: [
      { type: "text", content: "Orang - orangnya ngalir, tempat yang bisa dijadikan rumah kedua di kehidupan gw." }
    ],
    name: "Firdaus Ramadhan Nugroho"
  },
  {
    text: [
      { type: "text", content: "Wkwkwkwkwk, gataulah kacau bet, semoga sukses selalu, Ikastara Semarang!" }
    ],
    name: "Afifi Arkana"
  }
];

export default function TestimonialCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedChars, setTypedChars] = useState(0);

  useEffect(() => {
    // 5 second interval to change slide
    const slideInterval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      setTypedChars(0); // reset typing for new slide
    }, 5000);

    return () => clearInterval(slideInterval);
  }, []);

  useEffect(() => {
    const currentTestimonial = testimonials[currentIndex];
    const totalLength = currentTestimonial.text.reduce((acc, seg) => acc + seg.content.length, 0);

    if (typedChars >= totalLength) return;

    const typingTimer = setTimeout(() => {
      setTypedChars(prev => prev + 1);
    }, 30); // 30ms per character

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

  const testimonial = testimonials[currentIndex];

  return (
    <div className="w-full max-w-4xl mx-auto overflow-hidden relative min-h-[250px] flex items-center justify-center">
      <style>{`
        @keyframes swipeLeftIn {
          0% {
            opacity: 0;
            transform: translateX(100px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-swipe {
          animation: swipeLeftIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      
      <div key={currentIndex} className="animate-swipe flex flex-col w-full px-6">
        <p 
          className="text-xl md:text-2xl leading-relaxed text-neutral-800 text-justify min-h-[120px]"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          "{renderTypedText(testimonial.text, typedChars)}"
        </p>
        <p className="text-black text-lg md:text-xl mt-6 text-center">
          From <span className="font-bold">{testimonial.name}</span>
        </p>
      </div>
    </div>
  );
}
