"use client";

import { upsertCashflowTransaction } from "@/app/actions/dashboard";
import type { CashflowData } from "@/lib/types";
import { AdminButton } from "../AdminFormControls";
import type { ActionRunner } from "./types";

type CashflowManagementPanelProps = {
  cashflowData: CashflowData;
  pending: boolean;
  totalMoney: number;
  totalMoneyColor: string;
  sortedTransactions: Array<[string, CashflowData["transactions"][string]]>;
  formYear: number;
  setFormYear: (year: number) => void;
  formMonth: number;
  setFormMonth: (month: number) => void;
  formDate: number;
  setFormDate: (date: number) => void;
  currentYear: number;
  currentRealMonth: number;
  currentRealDate: number;
  monthOptions: number[];
  yearOptions: number[];
  validDays: number[];
  dayName: string;
  runAction: ActionRunner;
  onEditCashflowDay: (day: string) => void;
};

export function CashflowManagementPanel({ cashflowData, pending, totalMoney, totalMoneyColor, sortedTransactions, formYear, setFormYear, formMonth, setFormMonth, formDate, setFormDate, currentYear, currentRealMonth, currentRealDate, monthOptions, yearOptions, validDays, dayName, runAction, onEditCashflowDay }: CashflowManagementPanelProps) {
  return (
          <section className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/55 p-8 shadow-[0_40px_120px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
            <h2 className="font-[Arial,sans-serif] text-2xl font-bold tracking-normal text-black">
              Cash Flow Update
            </h2>
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm">
              <span className="font-[Arial,sans-serif] text-base font-bold text-black/70">Total</span>
              <span className={`font-[Arial,sans-serif] text-2xl font-bold ${totalMoneyColor}`}>
                Rp {totalMoney.toLocaleString("id-ID")}
              </span>
            </div>
            <p className="mt-4 font-[Arial,sans-serif] text-sm leading-6 text-black/60">
              Add or edit daily transaction entries for the Monthly Cash calendar.
            </p>

            <form action={runAction(upsertCashflowTransaction)} className="mt-8 space-y-4 font-[Arial,sans-serif]">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-bold text-black/70">Year</span>
                  <select
                    name="year"
                    value={formYear}
                    onChange={e => {
                      const newYear = Number(e.target.value);
                      setFormYear(newYear);
                      // Cap month to current month if switching to current year
                      const newMaxMonth = newYear === currentYear ? currentRealMonth : 12;
                      const clampedMonth = Math.min(formMonth, newMaxMonth);
                      if (clampedMonth !== formMonth) setFormMonth(clampedMonth);
                      // Cap date
                      const newMonthDays = new Date(newYear, clampedMonth, 0).getDate();
                      const newEnd = (newYear === currentYear && clampedMonth === currentRealMonth)
                        ? currentRealDate : newMonthDays;
                      if (formDate > newEnd) setFormDate(1);
                    }}
                    className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-center text-black shadow-inner outline-none transition focus:border-black focus:bg-white appearance-none bg-none cursor-pointer"
                  >
                    {yearOptions.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold text-black/70">Month</span>
                  <select 
                    name="month" 
                    value={formMonth} 
                    onChange={e => {
                      const newMonth = Number(e.target.value);
                      setFormMonth(newMonth);
                      const newMonthDays = new Date(formYear, newMonth, 0).getDate();
                      const newEnd = (formYear === currentYear && newMonth === currentRealMonth)
                        ? currentRealDate : newMonthDays;
                      if (formDate > newEnd) setFormDate(1);
                    }}
                    className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-center text-black shadow-inner outline-none transition focus:border-black focus:bg-white appearance-none bg-none cursor-pointer"
                  >
                    {monthOptions.map(m => (
                      <option key={m} value={m}>{new Date(formYear, m - 1).toLocaleString('en-US', { month: 'long' })}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <span className="block text-sm font-bold text-black/70">Date</span>
                  <div className="flex items-center text-sm font-bold text-black/50 bg-black/5 px-3 py-1 rounded-full pointer-events-none">
                    {dayName}
                  </div>
                </div>
                
                <input type="hidden" name="date" value={formDate} />
                
                <div className="flex flex-wrap gap-1.5">
                  {validDays.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setFormDate(d)}
                      className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-xs transition-all ${formDate === d ? 'bg-black text-white shadow-md' : 'bg-black/5 text-black/60 hover:bg-black/15'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[5rem_1fr]">
                <label className="block">
                  <span className="mb-1 block text-sm font-bold text-transparent select-none">+/-</span>
                  <select 
                    name="sign" 
                    className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-2xl text-center font-medium text-black shadow-inner outline-none transition focus:border-black focus:bg-white appearance-none bg-none cursor-pointer"
                  >
                    <option value="1">+</option>
                    <option value="-1">-</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold text-black/70">Amount</span>
                  <input 
                    name="amount" 
                    type="number" 
                    min="1"
                    className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" 
                    placeholder="50000" 
                    required 
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Description</span>
                <input
                  name="desc"
                  required
                  className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/40"
                  placeholder="Penerimaan iuran kas bulanan..."
                />
              </label>
              <AdminButton pending={pending}>Save Transaction</AdminButton>
            </form>

            <div className="mt-8 border-t border-black/20 pt-6 font-[Arial,sans-serif]">
              <h3 className="font-[Arial,sans-serif] text-base font-normal italic text-black">
                Latest Update
              </h3>
              <div className="mt-4 max-h-[22rem] space-y-3 overflow-auto pr-2">
                {sortedTransactions.map(([day, transaction]) => {
                  let monthName = "";
                  let dateNum = "";
                  if (day.includes('-')) {
                    const [y, m, d] = day.split('-');
                    const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
                    monthName = dateObj.toLocaleString('en-US', { month: 'short' });
                    dateNum = String(dateObj.getDate());
                  } else {
                    const dateObj = new Date(cashflowData.year, cashflowData.month - 1, Number(day));
                    monthName = dateObj.toLocaleString('en-US', { month: 'short' });
                    dateNum = day;
                  }

                  return (
                    <button 
                      key={day} 
                      type="button"
                      onClick={() => onEditCashflowDay(day)}
                      className="w-full text-left flex gap-4 items-center rounded-2xl border border-black/10 bg-white/60 shadow-sm p-4 text-sm transition-all hover:bg-white/80 hover:shadow-md cursor-pointer"
                    >
                      <div className="flex flex-col items-center justify-center leading-none min-w-[2.5rem]">
                        <span className="font-[Arial,sans-serif] font-bold text-black text-sm">{monthName}</span>
                        <span className="font-[Arial,sans-serif] font-bold text-red-600 text-2xl mt-1">{dateNum}</span>
                      </div>
                      <div>
                        <p className={`font-[Arial,sans-serif] text-base ${transaction.amount >= 0 ? 'text-green-600' : 'text-orange-500'}`}>
                          {transaction.amount >= 0 ? '+' : ''}{transaction.amount.toLocaleString("id-ID")}
                        </p>
                        <p className="mt-1 font-[Arial,sans-serif] text-black/60 leading-snug">{transaction.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
  );
}
