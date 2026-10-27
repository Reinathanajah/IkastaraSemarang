"use client";

import { useEffect, useRef } from "react";

type PatternItem = {
  x: number;
  y: number;
  rotation: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
};

function createPattern() {
  const items: PatternItem[] = [];

  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      items.push({
        x: (column / 10) * 100 + (Math.random() - 0.5) * 4,
        y: (row / 10) * 100 + (Math.random() - 0.5) * 4,
        rotation: (Math.random() - 0.5) * 10,
        bold: Math.random() > 0.5,
        italic: Math.random() > 0.5,
        underline: Math.random() > 0.5,
      });
    }
  }

  return items;
}

export function TextPatternBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    if (!container || !image) return;

    const items = createPattern();
    const renderPattern = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const fontSize = window.innerWidth >= 768 ? 24 : window.innerWidth >= 640 ? 14 : 12;
      const labels = items.map((item) => {
        const x = (item.x / 100) * width;
        const y = (item.y / 100) * height;
        const decoration = item.underline ? " text-decoration=\"underline\"" : "";

        return `<text x="${x}" y="${y}" transform="rotate(${item.rotation} ${x} ${y})" text-anchor="middle" dominant-baseline="middle" font-family="Times New Roman, Times, serif" font-size="${fontSize}px" font-weight="${item.bold ? "bold" : "normal"}" font-style="${item.italic ? "italic" : "normal"}" fill="#000000" fill-opacity="0.1"${decoration}>ikastara</text>`;
      }).join("");

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${labels}</svg>`;
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };

    renderPattern();
    const observer = new ResizeObserver(renderPattern);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div ref={containerRef} className="relative w-full h-full">
        <img ref={imageRef} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
