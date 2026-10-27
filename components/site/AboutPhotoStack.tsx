"use client";

import { useState } from "react";

interface AboutPhotoStackProps {
  image1: string;
  image2: string;
  alt1: string;
  alt2: string;
  rotation1?: string;
  rotation2?: string;
}

export default function AboutPhotoStack({ 
  image1, image2, alt1, alt2, 
  rotation1 = "-rotate-6", rotation2 = "rotate-6" 
}: AboutPhotoStackProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="relative w-[85%] sm:w-[65%] aspect-[4/3] cursor-pointer group z-10"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      {/* Helper text on mobile */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-600 opacity-100 md:opacity-0 transition-opacity whitespace-nowrap">
        Tap to changes
      </div>

      {/* Photo 2 */}
      <img 
        src={image2} 
        alt={alt2} 
        loading="lazy" 
        decoding="async" 
        className={`absolute inset-0 w-full h-full rounded-xl object-cover transition-all duration-500 ease-out shadow-[0_20px_50px_rgba(0,0,0,0.3)]
          ${isFlipped 
            ? `z-20 scale-100 ${rotation2} group-hover:scale-105` 
            : `z-10 scale-90 ${rotation2} translate-x-4 translate-y-4 opacity-70 group-hover:translate-x-8 group-hover:translate-y-8 group-hover:-rotate-12`
          }`}
      />
      
      {/* Photo 1 */}
      <img 
        src={image1} 
        alt={alt1} 
        loading="lazy" 
        decoding="async" 
        className={`absolute inset-0 w-full h-full rounded-xl object-cover transition-all duration-500 ease-out shadow-[0_20px_50px_rgba(0,0,0,0.3)]
          ${!isFlipped 
            ? `z-20 scale-100 ${rotation1} group-hover:scale-105` 
            : `z-10 scale-90 ${rotation1} translate-x-4 translate-y-4 opacity-70 group-hover:translate-x-8 group-hover:translate-y-8 group-hover:rotate-12`
          }`}
      />
    </div>
  );
}
