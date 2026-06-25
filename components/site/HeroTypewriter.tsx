"use client";

import { useEffect, useState } from "react";

const quote = '"Memberikan karya terbaik bagi masyarakat Semarang, bangsa, negara, dan dunia"';
const emphasizedWords = ["Semarang", "bangsa", "negara", "dunia"];

// Calculate bold indices once
const boldIndices = new Set<number>();
emphasizedWords.forEach(word => {
  const start = quote.indexOf(word);
  if (start !== -1) {
    for (let i = start; i < start + word.length; i++) {
      boldIndices.add(i);
    }
  }
});

export function HeroTypewriter() {
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    setVisibleChars(0);

    const startTimer = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        setVisibleChars((current) => {
          if (current >= quote.length) {
            window.clearInterval(interval);
            return current;
          }

          return current + 1;
        });
      }, 46);
    }, 610);

    return () => window.clearTimeout(startTimer);
  }, []);

  return (
    <h1 className="mx-auto max-w-4xl whitespace-pre-wrap text-center font-['Times_New_Roman',Times,serif] text-2xl font-normal italic leading-tight text-neutral-950 sm:text-3xl lg:text-[2.4rem]">
      {quote.split('').map((char, index) => {
        if (index >= visibleChars) return null;
        const isBold = boldIndices.has(index);
        return isBold ? <strong key={index} className="font-bold">{char}</strong> : <span key={index}>{char}</span>;
      })}
      {visibleChars < quote.length && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[0.9em] w-px translate-y-1 bg-neutral-950 align-baseline animate-pulse"
        />
      )}
    </h1>
  );
}
