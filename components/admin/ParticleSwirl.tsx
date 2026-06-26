"use client";

import { useEffect, useRef } from "react";

const COLORS = [
  "#000000", // black
  "#f97316", // orange-500
  "#facc15", // yellow-400
  "#ef4444", // red-500
];

export function ParticleSwirl() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", resize);

    const particles: any[] = [];
    const numParticles = 500;
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 1000,
        baseX: (Math.random() - 0.5) * width * 2, // Spread wider than screen
        baseY: (Math.random() - 0.5) * height * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 2 + 1,
        angle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.002 + 0.001, // Rotation speed
      });
    }

    let mouseX = width / 2;
    let mouseY = height / 2;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", onMouseMove);

    let time = 0;
    let animationFrameId: number;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // 3D Depth Layering
        p.z -= 1.5;
        if (p.z <= 0) p.z = 1000; // Reset depth

        // Swirl around center
        const dist = Math.sqrt(p.baseX * p.baseX + p.baseY * p.baseY);
        p.angle += p.speed;
        
        // 3D Wave field
        const waveX = Math.sin(time + p.baseY * 0.005) * 50 + Math.cos(time * 0.5 + p.z * 0.01) * 30;
        const waveY = Math.cos(time + p.baseX * 0.005) * 50 + Math.sin(time * 0.5 + p.z * 0.01) * 30;

        // Interactive mouse repel (creating a wave pushing particles away)
        // We use projected coords to check mouse collision
        const fov = 400;
        const scale = fov / (fov + p.z);
        
        const rotX = Math.cos(p.angle) * dist;
        const rotY = Math.sin(p.angle) * dist;

        let screenX = width / 2 + (rotX + waveX) * scale;
        let screenY = height / 2 + (rotY + waveY) * scale;

        const mdx = screenX - mouseX;
        const mdy = screenY - mouseY;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        
        if (mDist < 150) {
          const repel = (150 - mDist) * 0.1;
          screenX += (mdx / mDist) * repel;
          screenY += (mdy / mDist) * repel;
        }

        // Draw particle dash
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(p.angle + Math.PI / 2); // Orient outward like sparks
        
        ctx.fillStyle = p.color;
        // Fade based on Z depth
        ctx.globalAlpha = Math.max(0, 1 - p.z / 1000);
        
        const w = p.size * scale * 2;
        const h = p.size * scale * 8;
        
        // Only draw if on screen
        if (screenX > -50 && screenX < width + 50 && screenY > -50 && screenY < height + 50) {
          ctx.beginPath();
          ctx.roundRect(-w/2, -h/2, w, h, w/2);
          ctx.fill();
        }
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 z-0 opacity-90 pointer-events-auto" 
      style={{ touchAction: 'none' }}
    />
  );
}
