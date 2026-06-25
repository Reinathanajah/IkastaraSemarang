"use client";

import { useEffect, useState } from "react";

interface StarDustProps {
  count?: number;
  className?: string;
}

export function StarDust({ count = 40, className = "absolute inset-0 overflow-hidden pointer-events-none z-10" }: StarDustProps) {
  const [particles, setParticles] = useState<{ id: string; left: string; top: string; size: string; duration: string; ttl: number; createdAt: number }[]>([]);

  useEffect(() => {
    // Initial batch
    const now = Date.now();
    const initialDust = Array.from({ length: count }).map(() => ({
      id: Math.random().toString(36).substr(2, 9),
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 8 + 8}px`, // 8 to 16px
      duration: `${Math.random() * 3 + 4}s`, // 4 to 7s
      ttl: Math.random() * 4000 + 4000, // 4 to 8s life
      createdAt: now,
    }));
    setParticles(initialDust);

    const intervalId = setInterval(() => {
      setParticles(current => {
        const currentTime = Date.now();
        // Keep particles that haven't exceeded their TTL
        const alive = current.filter(p => currentTime - p.createdAt < p.ttl);
        
        // Spawn new ones to replace dead ones
        const needed = count - alive.length;
        if (needed > 0) {
          const newParticles = Array.from({ length: needed }).map(() => ({
            id: Math.random().toString(36).substr(2, 9),
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            size: `${Math.random() * 8 + 8}px`,
            duration: `${Math.random() * 3 + 4}s`,
            ttl: Math.random() * 4000 + 4000,
            createdAt: currentTime,
          }));
          return [...alive, ...newParticles];
        }
        return alive;
      });
    }, 500);

    return () => clearInterval(intervalId);
  }, [count]);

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
