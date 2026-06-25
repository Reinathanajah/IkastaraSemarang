"use client";

import { useState, useEffect, useRef } from "react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const JUNE_TRANSACTIONS: Record<number, { amount: number, desc: string }> = {
  3: { amount: -50000, desc: "Pembayaran biaya kebersihan sekretariat" },
  7: { amount: 150000, desc: "Penerimaan iuran kas bulanan dari anggota" },
  12: { amount: -25000, desc: "Pembelian perlengkapan ATK" },
  15: { amount: -100000, desc: "Biaya konsumsi rapat rutin bulanan" },
  22: { amount: 300000, desc: "Sumbangan donatur untuk kas Ikastara" },
  28: { amount: -75000, desc: "Pengeluaran operasional mendadak" },
};

const formatCurrency = (val: number) => {
  return `Rp ${val.toLocaleString('id-ID')},00-`;
};

export function HeatmapCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // Start at June 2026
  
  // Animation state
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [selectedDayDesc, setSelectedDayDesc] = useState<string>("");
  const [targetBalance, setTargetBalance] = useState(500000); // Default June balance
  const [displayBalance, setDisplayBalance] = useState(500000);
  const [colorState, setColorState] = useState<'white' | 'green' | 'red'>('white');
  
  const animationRef = useRef<number | null>(null);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calculate days to show in the calendar grid
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Create grid cells
  const gridCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    gridCells.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    gridCells.push(i);
  }

  const handleDayClick = (day: number) => {
    if (!selectedDateStr) {
      setDisplayBalance(0);
    }
    setSelectedDateStr(`${MONTHS[month]} ${day}, ${year}`);
    
    if (year === 2026 && month === 5) { // June 2026
      let balance = 500000;
      for (let i = 1; i <= day; i++) {
        if (JUNE_TRANSACTIONS[i]) {
          balance += JUNE_TRANSACTIONS[i].amount;
        }
      }
      setTargetBalance(balance);
      
      if (JUNE_TRANSACTIONS[day]) {
        setSelectedDayDesc(JUNE_TRANSACTIONS[day].desc + ".");
      } else {
        setSelectedDayDesc("nothing happen.");
      }
    } else {
      setTargetBalance(0);
      setSelectedDayDesc("nothing happen.");
    }
  };

  // Animation effect
  useEffect(() => {
    if (displayBalance === targetBalance) {
      setColorState('white');
      return;
    }

    const startBalance = displayBalance;
    const diff = targetBalance - startBalance;
    const duration = 800; // ms
    let startTime: number | null = null;

    setColorState(diff > 0 ? 'green' : 'red');

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function (easeOutQuart)
      const ease = 1 - Math.pow(1 - progress, 4);
      
      const current = startBalance + (diff * ease);
      setDisplayBalance(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayBalance(targetBalance);
        setColorState('white');
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [targetBalance, selectedDateStr]); // Trigger when target or selected date changes

  // Update default balance when switching months without clicking a day
  useEffect(() => {
    if (year === 2026 && month === 5) {
      setTargetBalance(500000);
    } else {
      setTargetBalance(0);
    }
    setSelectedDateStr(null);
    setSelectedDayDesc("");
  }, [month, year]);

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* Top Section (Line, Select Date, Balance) */}
      <div className="w-full max-w-md mb-8 flex flex-col items-center justify-center min-h-[70px]">
        {selectedDateStr && (
          <div className="text-white/80 text-sm font-medium mb-1">
            {selectedDateStr}
          </div>
        )}
        <div 
          className={`text-3xl sm:text-4xl tracking-tight tabular-nums transition-colors duration-150 drop-shadow-lg ${
            !selectedDateStr ? 'text-white/80 font-medium' :
            colorState === 'green' ? 'text-green-400 font-bold' : 
            colorState === 'red' ? 'text-red-400 font-bold' : 
            'text-white font-bold'
          }`}
          style={{ fontFamily: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
        >
          {selectedDateStr ? formatCurrency(Math.round(displayBalance)) : "Select the Date"}
        </div>
        <div className="w-full h-px bg-white/20 mt-4" />
      </div>

      {/* Calendar Box */}
      <div className="w-full max-w-md h-fit bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 sm:p-10 flex flex-col shadow-2xl relative z-30">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 text-white">
          <button 
            onClick={prevMonth} 
            className="text-2xl font-light hover:text-yellow-400 transition"
            aria-label="Previous Month"
          >
            &lt;
          </button>
          <div 
            className="text-xl sm:text-2xl tracking-wide"
            style={{ fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}
          >
            {MONTHS[month]} {year}
          </div>
          <button 
            onClick={nextMonth} 
            className="text-2xl font-light hover:text-yellow-400 transition"
            aria-label="Next Month"
          >
            &gt;
          </button>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-3 mb-6">
          {DAYS.map((day, idx) => (
            <div key={idx} className="text-center text-xs font-semibold text-white/60">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-3 sm:gap-4 flex-grow content-start">
          {gridCells.map((cell, idx) => {
            let bgColorClass = "bg-neutral-400/40"; // Default grey
            
            if (cell !== null && year === 2026 && month === 5) { // June 2026 mock data
              const transaction = JUNE_TRANSACTIONS[cell];
              if (transaction) {
                if (transaction.amount > 0) bgColorClass = "bg-green-500/80 shadow-[0_0_10px_rgba(34,197,94,0.5)]";
                else if (transaction.amount < 0) bgColorClass = "bg-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.5)]";
              }
            }

            return (
              <div key={idx} className="aspect-square flex items-center justify-center">
                {cell !== null && (
                  <div 
                    onClick={() => handleDayClick(cell)}
                    className={`w-full h-full rounded-md sm:rounded-lg border border-white/10 transition-transform duration-200 hover:scale-110 cursor-pointer ${bgColorClass}`}
                    title={`Day ${cell}`}
                  />
                )}
              </div>
            );
          })}
        </div>

      </div>

      {/* Transaction Description */}
      <div className="w-full max-w-md mt-8 flex justify-center min-h-[40px]">
        {selectedDayDesc && (
          <div 
            className="text-center text-white/80 text-xl"
            style={{ fontFamily: 'Arial, sans-serif', fontStyle: 'italic', fontWeight: 'normal' }}
          >
            {selectedDayDesc}
          </div>
        )}
      </div>

    </div>
  );
}
