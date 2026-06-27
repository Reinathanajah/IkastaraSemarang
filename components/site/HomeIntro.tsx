"use client";

import { useEffect, useState } from "react";

const INTRO_STATE_KEY = "ikastara-semarang-home-intro-state";
type IntroPhase = "start" | "reveal" | "exit";

export function HomeIntro() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<IntroPhase>("start");

  useEffect(() => {
    const navEntry = window.performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";

    if (isReload) {
      window.sessionStorage.removeItem(INTRO_STATE_KEY);
    }

    const currentState = window.sessionStorage.getItem(INTRO_STATE_KEY);

    if (currentState === "1") {
      return;
    }

    setVisible(true);
    setPhase("start");
    window.sessionStorage.setItem(INTRO_STATE_KEY, "1");

    const revealTimer = window.setTimeout(() => setPhase("reveal"), 110);
    const exitTimer = window.setTimeout(() => setPhase("exit"), 1100);
    const hideTimer = window.setTimeout(() => setVisible(false), 1650);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      aria-label="Memuat halaman Ikastara Semarang"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-white transition-opacity duration-[900ms] ease-out"
      style={{ opacity: phase === "exit" ? 0 : 1 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/images/local/loading.webp"
        alt="Ikastara Semarang"
        data-state={phase}
        decoding="async"
        className="h-auto w-[22rem] max-w-[45%] md:max-w-[30vw] object-contain transition-[opacity,filter,transform] duration-[1200ms] ease-out"
        style={{
          opacity: phase === "start" ? 0 : 1,
          filter: phase === "start" ? "saturate(0.25)" : "saturate(1)",
          transform: "translate(0, 0) scale(1)"
        }}
      />
    </div>
  );
}
