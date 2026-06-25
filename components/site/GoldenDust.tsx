"use client";

import { useEffect, useState } from "react";

interface GoldenDustProps {
  count?: number;
  className?: string;
}

export function GoldenDust({ count = 40, className = "absolute inset-0 overflow-hidden pointer-events-none z-10" }: GoldenDustProps) {
  const [particles, setParticles] = useState<{ id: string; left: string; top: string; size: string; duration: string; ttl: number; createdAt: number }[]>([]);

  useEffect(() => {
    // Initial batch
    const now = Date.now();
    const initialDust = Array.from({ length: count }).map(() => ({
      id: Math.random().toString(36).substr(2, 9),
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 2}px`, // 2px to 5px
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
            size: `${Math.random() * 3 + 2}px`,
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
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: '#FFEB3B', // Vibrant Yellow
            animation: `dust ${p.duration} ease-in-out infinite both`,
            boxShadow: '0 0 6px 1px #FFC107, 0 0 10px 2px #FF9800' // Scaled down glow
          }}
        />
      ))}
    </div>
  );
}
