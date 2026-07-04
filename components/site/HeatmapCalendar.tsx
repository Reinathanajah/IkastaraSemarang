"use client";

import { useState, useEffect, useRef } from "react";
import type { CashflowTransaction } from "@/lib/types";
import { StarDust } from "@/components/site/StarDust";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

type HeatmapCalendarProps = {
  year: number;
  month: number;
  startingBalance: number;
  transactions: Record<string, CashflowTransaction>;
};

const formatCurrency = (val: number) => {
  const abs = Math.abs(val);
  return val < 0 ? `Rp -${abs.toLocaleString('id-ID')}` : `Rp ${abs.toLocaleString('id-ID')}`;
};

const cashflowDateKey = (year: number, month: number, day: number) => {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

export function HeatmapCalendar({
  year: targetYear,
  month: targetMonth,
  startingBalance,
  transactions
}: HeatmapCalendarProps) {
  const targetMonthIndex = Math.max(0, Math.min(11, targetMonth - 1));
  const [currentDate, setCurrentDate] = useState(new Date(targetYear, targetMonthIndex, 1));
  
  // Animation state
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [selectedDayDesc, setSelectedDayDesc] = useState<string>("");
  const [selectedTx, setSelectedTx] = useState<CashflowTransaction | null>(null);
  const [targetBalance, setTargetBalance] = useState(startingBalance);
  const [displayBalance, setDisplayBalance] = useState(startingBalance);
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

    // Compute cumulative balance up to the clicked date.
    // Sums all transactions chronologically up to the clicked date key.
    const clickedDateKey = cashflowDateKey(year, month + 1, day);
    let balance = startingBalance;

    for (const [dateKey, tx] of Object.entries(transactions)) {
      if (dateKey <= clickedDateKey) {
        balance += tx.amount;
      }
    }
    setTargetBalance(balance);

    const selectedTransaction = transactions[clickedDateKey];
    if (selectedTransaction) {
      setSelectedDayDesc(selectedTransaction.desc + ".");
      setSelectedTx(selectedTransaction);
    } else {
      setSelectedDayDesc("nothing happen.");
      setSelectedTx(null);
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
    // Compute current cumulative balance at the start of the displayed month (up to day 1, or simply day 0 of this month)
    const firstDayKey = cashflowDateKey(year, month + 1, 1);
    let balance = startingBalance;
    for (const [dateKey, tx] of Object.entries(transactions)) {
      if (dateKey < firstDayKey) {
        balance += tx.amount;
      }
    }

    setTargetBalance(balance);
    setDisplayBalance(balance);
    setSelectedDateStr(null);
    setSelectedDayDesc("");
    setSelectedTx(null);
  }, [month, year, startingBalance, targetMonthIndex, targetYear, transactions]);

  return (
    <div className="relative z-10 w-full px-3 sm:px-6 md:px-10 mx-auto flex flex-col md:flex-row items-start justify-between flex-grow pb-10 md:pb-0 h-auto gap-8 md:gap-6">
      
      {/* Left half: big calendar fills the whole left column */}
      <div className="w-full md:w-1/2 flex flex-col items-stretch z-30 h-full">
          
        {/* Balance / date header */}
        <div className="w-full mb-4 sm:mb-6 flex flex-col items-start justify-center min-h-[58px] sm:min-h-[80px]">
          {selectedDateStr && (
            <div className="text-white/80 text-sm sm:text-base font-medium mb-1">
              {selectedDateStr}
            </div>
          )}
          <div 
            className={`text-3xl sm:text-5xl md:text-6xl tracking-tight tabular-nums transition-colors duration-150 drop-shadow-lg ${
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

        {/* Calendar Box — fills all available width */}
        <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 flex flex-col shadow-2xl">
          
          {/* Month/Year Header */}
          <div className="flex items-center justify-between mb-4 sm:mb-8 text-white">
            <button 
              onClick={prevMonth} 
              className="text-2xl sm:text-3xl font-light hover:text-yellow-400 transition px-2"
              aria-label="Previous Month"
            >
              &lt;
            </button>
            <div 
              className="text-xl sm:text-3xl tracking-wide"
              style={{ fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}
            >
              {MONTHS[month]} {year}
            </div>
            <button 
              onClick={nextMonth} 
              className="text-2xl sm:text-3xl font-light hover:text-yellow-400 transition px-2"
              aria-label="Next Month"
            >
              &gt;
            </button>
          </div>

          {/* Day-of-week labels */}
          <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-2 sm:mb-4">
            {DAYS.map((day, idx) => (
              <div key={idx} className="text-center text-xs sm:text-base font-semibold text-white/60">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid — big cells, big gaps */}
          <div className="grid grid-cols-7 gap-2 sm:gap-4 md:gap-5 flex-grow content-start">
            {gridCells.map((cell, idx) => {
              let bgColorClass = "bg-white/20";

              if (cell !== null) {
                const transaction = transactions[cashflowDateKey(year, month + 1, cell)];
                if (transaction) {
                  if (transaction.amount > 0) bgColorClass = "bg-green-500/80 shadow-[0_0_12px_rgba(34,197,94,0.6)]";
                  else if (transaction.amount < 0) bgColorClass = "bg-red-500/80 shadow-[0_0_12px_rgba(239,68,68,0.6)]";
                }
              }

              return (
                <div key={idx} className="aspect-square flex items-center justify-center">
                  {cell !== null && (
                    <div 
                      onClick={() => handleDayClick(cell)}
                      className={`w-full h-full rounded-xl sm:rounded-2xl border border-white/10 transition-transform duration-200 hover:scale-110 cursor-pointer ${bgColorClass}`}
                      title={`Day ${cell}`}
                    />
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Description Box — below calendar, same full width */}
        <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col items-center justify-center min-h-[80px] mt-4">
          {selectedDayDesc ? (
            <>
              <div 
                className="text-center text-white/80 text-sm sm:text-base mb-1 leading-relaxed"
                style={{ fontFamily: 'Arial, sans-serif', fontStyle: 'italic' }}
              >
                {selectedDayDesc}
              </div>
              {selectedTx && (
                <div 
                  className={`text-center text-base sm:text-xl font-bold tracking-wide mt-1 ${
                    selectedTx.amount < 0 ? 'text-orange-400' : 'text-green-400'
                  }`}
                >
                  {selectedTx.amount < 0 
                    ? `- Rp ${Math.abs(selectedTx.amount).toLocaleString('id-ID')}` 
                    : `+ Rp ${selectedTx.amount.toLocaleString('id-ID')}`}
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-white/40 text-sm sm:text-base italic">
              Select a date to see details
            </div>
          )}
        </div>
      </div>

      {/* Right half: Rupiah image + stardust */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-end relative h-full min-h-[320px] md:min-h-[500px]">
        <StarDust count={15} className="absolute -inset-10 pointer-events-none z-10" />
        <img
          src="/assets/images/kas/rpkas.webp"
          alt="RP Kas"
          loading="lazy"
          decoding="async"
          className="h-[180px] sm:h-[350px] md:h-[480px] object-contain object-bottom drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative z-20 md:-translate-y-[15%] pointer-events-none"
        />
      </div>

    </div>
  );
}
