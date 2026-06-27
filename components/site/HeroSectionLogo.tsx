"use client";

import { useEffect, useState } from "react";

export function HeroSectionLogo() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`pointer-events-none absolute left-0 w-full flex justify-center top-[28%] lg:top-[15%] z-10 transition-opacity duration-[1600ms] ease-out ${
        entered ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      <img
        src="/assets/images/local/loading.webp"
        alt=""
        width={600}
        height={600}
        fetchPriority="high"
        decoding="async"
        className="h-auto w-[55%] sm:w-[50%] md:w-[30vw] max-w-[28rem] object-contain"
      />
    </div>
  );
}
