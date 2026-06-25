"use client";

const PATTERN = ["one.png", "two.png", "three.png", "four.png"];

export function MonthlyCashBackground() {
  const scatteredItems = [
    { src: "one.png", pos: "top-[10%] left-[8%]", angle: -35 },
    { src: "two.png", pos: "top-[15%] right-[12%]", angle: 15 },
    { src: "three.png", pos: "top-[45%] left-[4%]", angle: 45 },
    { src: "four.png", pos: "top-[50%] right-[6%]", angle: -20 },
    { src: "one.png", pos: "bottom-[30%] left-[10%]", angle: -10 },
    { src: "two.png", pos: "bottom-[25%] right-[15%]", angle: 30 },
    { src: "three.png", pos: "bottom-[5%] left-[10%]", angle: -45 },
    { src: "four.png", pos: "bottom-[10%] right-[8%]", angle: 10 },
    { src: "two.png", pos: "top-[5%] left-[30%]", angle: 25 },
  ];

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {scatteredItems.map((item, idx) => (
        <img 
          key={idx}
          src={`/assets/images/kas/${item.src}`}
          alt="pattern"
          style={{ transform: `rotate(${item.angle}deg)` }}
          className={`absolute ${item.pos} w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 object-contain drop-shadow-md opacity-70`}
        />
      ))}
    </div>
  );
}
