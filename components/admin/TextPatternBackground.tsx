"use client";

import { useEffect, useState } from "react";

export function TextPatternBackground() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const newItems = [];
    // Create a grid of words
    const rows = 10;
    const cols = 10;
    
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Randomly skip some to make it feel more organic, or keep it uniform
        const isBold = Math.random() > 0.5;
        const isItalic = Math.random() > 0.5;
        const isUnderline = Math.random() > 0.5;
        
        let className = "font-['Times_New_Roman',Times,serif] text-xs sm:text-sm md:text-2xl text-black/10 select-none whitespace-nowrap absolute ";
        if (isBold) className += "font-bold ";
        if (isItalic) className += "italic ";
        if (isUnderline) className += "underline underline-offset-4 ";
        
        // Jitter the positions slightly so it's not a rigid grid
        const jitterX = (Math.random() - 0.5) * 4;
        const jitterY = (Math.random() - 0.5) * 4;
        
        const top = (r / rows) * 100 + jitterY;
        const left = (c / cols) * 100 + jitterX;

        newItems.push({
          id: `${r}-${c}`,
          className,
          top: `${top}%`,
          left: `${left}%`,
          // Slight rotation jitter
          rotation: (Math.random() - 0.5) * 10
        });
      }
    }
    setItems(newItems);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="relative w-full h-full">
        {items.map((item) => (
          <span
            key={item.id}
            className={item.className}
            style={{
              top: item.top,
              left: item.left,
              transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
            }}
          >
            ikastara
          </span>
        ))}
      </div>
    </div>
  );
}
