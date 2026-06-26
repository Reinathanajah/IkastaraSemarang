"use client";

import { useMemo, useState, useEffect } from "react";

interface StarDustProps {
  count?: number;
  className?: string;
}

export function StarDust({ count = 30, className = "absolute inset-0 overflow-hidden pointer-events-none z-0" }: StarDustProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const particles = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: count }).map(() => ({
      id: Math.random().toString(36).slice(2, 11),
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 8 + 8}px`,
      duration: `${Math.random() * 3 + 4}s`,
      delay: `${Math.random() * -7}s`
    }));
  }, [count, mounted]);

  return (
    <div className={className}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute flex items-center justify-center text-[#FFEB3B]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animation: `dust ${p.duration} ease-in-out infinite both`,
            animationDelay: p.delay,
            filter: 'drop-shadow(0 0 4px #FFC107) drop-shadow(0 0 10px #FF9800)'
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
