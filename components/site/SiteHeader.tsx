"use client";

import React, { memo, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const navItems = [
  { href: "/" as const, label: "Back", isBack: true },
  { href: "/tentang" as const, label: "Tentang Kami", isBack: false }
];

const CREATIVE_TEXT = "IKASTARA SEMARANG";
const CREATIVE_TEXT_STYLES = [
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'italic' }, // I
  { fontFamily: 'Arial, sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // K
  { fontFamily: '"Courier New", monospace', fontWeight: 'bold', fontStyle: 'normal' }, // A
  { fontFamily: '"Times New Roman", serif', fontWeight: 'normal', fontStyle: 'italic' }, // S
  { fontFamily: 'Impact, sans-serif', fontWeight: 'normal', fontStyle: 'normal', transform: 'scale(1.1)' }, // T
  { fontFamily: 'Verdana, sans-serif', fontWeight: 'bold', fontStyle: 'normal' }, // A
  { fontFamily: '"Trebuchet MS", sans-serif', fontWeight: 'normal', fontStyle: 'italic' }, // R
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'normal' }, // A
  {}, // space
  { fontFamily: '"Arial Black", sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // S
  { fontFamily: '"Courier New", monospace', fontWeight: 'normal', fontStyle: 'italic' }, // E
  { fontFamily: '"Times New Roman", serif', fontWeight: 'bold', fontStyle: 'normal' }, // M
  { fontFamily: 'Verdana, sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // A
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'italic' }, // R
  { fontFamily: 'Impact, sans-serif', fontWeight: 'normal', fontStyle: 'normal', transform: 'scale(1.1)' }, // A
  { fontFamily: 'Arial, sans-serif', fontWeight: 'bold', fontStyle: 'normal' }, // N
  { fontFamily: '"Trebuchet MS", sans-serif', fontWeight: 'normal', fontStyle: 'italic' }, // G
] as const;

const CreativeText = memo(function CreativeText() {
  return (
    <div className="pointer-events-none absolute left-20 right-16 top-1/2 flex -translate-y-1/2 items-center justify-center overflow-hidden sm:left-24 sm:right-24 lg:left-1/2 lg:right-auto lg:-translate-x-1/2">
      <span className="flex min-w-0 items-baseline justify-center gap-[0.08rem] whitespace-nowrap text-[0.68rem] text-neutral-800 tracking-wider sm:gap-1 sm:text-lg lg:gap-2 lg:text-2xl">
        {CREATIVE_TEXT.split('').map((char, index) => (
          <span
            key={index}
            aria-hidden={char === ' ' ? true : undefined}
            className={char === ' ' ? 'inline-block w-2 sm:w-5 lg:w-8' : undefined}
            style={{ ...CREATIVE_TEXT_STYLES[index], display: 'inline-block' }}
          >
            {char === ' ' ? '' : char}
          </span>
        ))}
      </span>
    </div>
  );
});

export function SiteHeader() {
  const [animate, setAnimate] = useState(false);
  const pathname = usePathname();

  const isAdminRoute = pathname?.startsWith("/zigizega");

  useEffect(() => {
    if (isAdminRoute) return;

    const navEntry = window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const isReload = navEntry?.type === "reload";

    if (isReload) {
      try {
        window.sessionStorage.removeItem("ikastara-semarang-home-intro-state");
      } catch {}
    }

    const currentState = window.sessionStorage.getItem("ikastara-semarang-home-intro-state");
    if (currentState !== "1" || isReload) {
      setAnimate(true);
    }
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return null;
  }

  const visibleNavItems = navItems.filter(item => {
    if (item.isBack && pathname !== '/tentang') return false;
    return true;
  });

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-white/95 shadow-[0_4px_18px_rgba(0,0,0,0.08)] backdrop-blur ${animate ? 'animate-header-intro' : ''}`}>
      {/* Absolute logo on the very left of the screen */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center z-10">
        <img
          src="/assets/images/local/favicon.webp"
          alt="Ikastara Logo"
          decoding="async"
          className="h-12 w-12 object-contain drop-shadow-sm sm:h-[68px] sm:w-[68px]"
        />
      </div>

      <nav className="relative mx-auto flex min-h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <div className="flex items-center w-16"></div> {/* Empty spacer to maintain layout */}

        <CreativeText />

        <div className="hidden items-center gap-7 lg:flex">
          {visibleNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={item.isBack ? () => sessionStorage.setItem("ikastara-semarang-home-intro-state", "1") : undefined}
              className="relative text-base font-medium text-neutral-700 transition hover:text-[#211957] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211957]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <details className="group relative lg:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded border border-neutral-200 text-[#211957] transition hover:bg-[#f5f4fb]">
            <span className="sr-only">Buka navigasi</span>
            <span aria-hidden="true" className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
            </span>
          </summary>
          <div className="absolute right-0 mt-3 w-64 rounded-md border border-neutral-200 bg-white p-3 shadow-xl">
            {visibleNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={item.isBack ? () => sessionStorage.setItem("ikastara-semarang-home-intro-state", "1") : undefined}
                className="block rounded px-3 py-3 text-sm font-semibold text-neutral-700 hover:bg-[#f5f4fb] hover:text-[#211957]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </header>
  );
}
