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
      className={`pointer-events-none absolute left-1/2 top-[35%] lg:top-[42%] z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-[1600ms] ease-out ${
        entered ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/images/local/loading.webp"
        alt=""
        decoding="async"
        className="h-auto w-[22rem] max-w-[45%] md:max-w-[30vw] object-contain"
      />
    </div>
  );
}
