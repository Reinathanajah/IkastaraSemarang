"use client";

import { useMemo, useState, useEffect } from "react";

interface GoldenDustProps {
  count?: number;
  className?: string;
}

export function GoldenDust({ count = 40, className = "absolute inset-0 overflow-hidden pointer-events-none z-10" }: GoldenDustProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const particles = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: count }).map(() => ({
      id: Math.random().toString(36).slice(2, 11),
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 2}px`,
      duration: `${Math.random() * 3 + 4}s`,
      delay: `${Math.random() * -7}s`
    }));
  }, [count, mounted]);

  return (
    <div className={className}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: '#FFEB3B', // Vibrant Yellow
            animation: `dust ${p.duration} ease-in-out infinite both`,
            animationDelay: p.delay,
            boxShadow: '0 0 6px 1px #FFC107, 0 0 10px 2px #FF9800' // Scaled down glow
          }}
        />
      ))}
    </div>
  );
}
