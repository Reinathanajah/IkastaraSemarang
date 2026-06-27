"use client";

import { usePathname } from "next/navigation";

const IKASTARA_STYLES = [
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'italic' }, // I
  { fontFamily: 'Arial, sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // K
  { fontFamily: '"Courier New", monospace', fontWeight: 'bold', fontStyle: 'normal' }, // A
  { fontFamily: '"Times New Roman", serif', fontWeight: 'normal', fontStyle: 'italic' }, // S
  { fontFamily: 'Impact, sans-serif', fontWeight: 'normal', fontStyle: 'normal', transform: 'scale(1.1)' }, // T
  { fontFamily: 'Verdana, sans-serif', fontWeight: 'bold', fontStyle: 'normal' }, // A
  { fontFamily: '"Trebuchet MS", sans-serif', fontWeight: 'normal', fontStyle: 'italic' }, // R
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'normal' }, // A
];

const SEMARANG_STYLES = [
  { fontFamily: '"Arial Black", sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // S
  { fontFamily: '"Courier New", monospace', fontWeight: 'normal', fontStyle: 'italic' }, // E
  { fontFamily: '"Times New Roman", serif', fontWeight: 'bold', fontStyle: 'normal' }, // M
  { fontFamily: 'Verdana, sans-serif', fontWeight: 'normal', fontStyle: 'normal' }, // A
  { fontFamily: 'Georgia, serif', fontWeight: 'bold', fontStyle: 'italic' }, // R
  { fontFamily: 'Impact, sans-serif', fontWeight: 'normal', fontStyle: 'normal', transform: 'scale(1.1)' }, // A
  { fontFamily: 'Arial, sans-serif', fontWeight: 'bold', fontStyle: 'normal' }, // N
  { fontFamily: '"Trebuchet MS", sans-serif', fontWeight: 'normal', fontStyle: 'italic' }, // G
];

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname?.startsWith("/zigizega")) {
    return null;
  }

  return (
    <footer className="border-t border-neutral-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:px-12">
        <div>
          <div className="flex items-center gap-4">
            <img
              src="/assets/images/local/favicon.webp"
              alt="Logo"
              loading="lazy"
              decoding="async"
              className="h-12 w-12 object-contain drop-shadow-sm sm:h-[68px] sm:w-[68px]"
            />
            <div className="flex flex-col">
              <span className="flex items-baseline gap-[0.08rem] sm:gap-1 lg:gap-2 text-[0.68rem] sm:text-lg lg:text-2xl font-bold text-[#211957] tracking-wider">
                {"IKASTARA".split('').map((char, index) => (
                  <span key={index} style={{ ...IKASTARA_STYLES[index], display: 'inline-block' }}>
                    {char}
                  </span>
                ))}
              </span>
              <span className="flex items-baseline gap-[0.08rem] sm:gap-1 lg:gap-2 text-[0.68rem] sm:text-lg lg:text-2xl font-semibold text-neutral-500 tracking-[0.2em] mt-1 uppercase">
                {"SEMARANG".split('').map((char, index) => (
                  <span key={index} style={{ ...SEMARANG_STYLES[index], display: 'inline-block' }}>
                    {char}
                  </span>
                ))}
              </span>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-neutral-600">
            Wadah silaturahmi, kontribusi, dan transparansi kas Ikastara wilayah Semarang.
          </p>
        </div>

        <address className="not-italic lg:text-right">
          <p className="text-lg font-semibold text-neutral-800">Semarang, Jawa Tengah</p>
          <p className="mt-2 text-sm text-neutral-600">
            Email: ikastarasemarangraya@gmail.com
          </p>
        </address>
      </div>
      <div className="shadow-[0_-4px_18px_rgba(0,0,0,0.08)]">
        <p className="mx-auto max-w-7xl px-5 py-4 text-center text-sm text-neutral-600">
          2026 © Copyright Ikastara Semarang
        </p>
      </div>
    </footer>
  );
}
