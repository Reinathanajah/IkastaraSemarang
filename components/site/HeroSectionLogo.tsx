"use client";

import { useEffect, useState } from "react";

export function HeroSectionLogo() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    // Fade in logo at 1200ms as intro exits
    const timer = window.setTimeout(() => setEntered(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`pointer-events-none absolute left-0 w-full flex justify-center top-[28%] lg:top-[15%] z-10 transition-opacity duration-[1400ms] ease-out ${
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
        className="h-auto w-[40%] sm:w-[35%] md:w-[22vw] max-w-[18rem] object-contain"
      />
    </div>
  );
}
