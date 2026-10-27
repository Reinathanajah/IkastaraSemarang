"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CashflowData, EventsData } from "@/lib/types";
import type { ActionResult } from "./dashboard/types";
import { dateInputValue } from "./dashboard/utils";
import { EventEditModal } from "./dashboard/EventEditModal";
import { CashflowEditModal } from "./dashboard/CashflowEditModal";
import { EventsManagementPanel } from "./dashboard/EventsManagementPanel";
import { CashflowManagementPanel } from "./dashboard/CashflowManagementPanel";
import { AdminHeader } from "./AdminHeader";
import { TextPatternBackground } from "./TextPatternBackground";

type AdminDashboardProps = {
  eventsData: EventsData;
  cashflowData: CashflowData;
  blobConfigured: boolean;
  initialDate: string;
};

function parseDateParts(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month, day };
}

export function AdminDashboard({ eventsData, cashflowData, blobConfigured, initialDate }: AdminDashboardProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [editingCardIndex, setEditingCardIndex] = useState<number | null>(null);
  const [editingCashflowDay, setEditingCashflowDay] = useState<string | null>(null);

  const [today, setToday] = useState(() => parseDateParts(initialDate));
  const currentYear = today.year;
  const currentRealMonth = today.month;
  const currentRealDate = today.day;

  const [formYear, setFormYear] = useState(currentYear);
  const [formMonth, setFormMonth] = useState(currentRealMonth);
  const [formDate, setFormDate] = useState(currentRealDate);

  useEffect(() => {
    const now = new Date();
    const localDate = {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };

    if (
      localDate.year !== currentYear ||
      localDate.month !== currentRealMonth ||
      localDate.day !== currentRealDate
    ) {
      setToday(localDate);
      setFormYear(localDate.year);
      setFormMonth(localDate.month);
      setFormDate(localDate.day);
    }
  }, [initialDate, currentYear, currentRealMonth, currentRealDate]);

  // For past years: all 12 months; for current year: Jan→current month
  const maxMonth = formYear === currentYear ? currentRealMonth : 12;
  const monthOptions = Array.from({ length: maxMonth }, (_, i) => i + 1);

  // For current year+month: days 1→today; otherwise all days in month
  const daysInSelectedMonth = new Date(formYear, formMonth, 0).getDate();
  const endDay = (formYear === currentYear && formMonth === currentRealMonth)
    ? currentRealDate
    : daysInSelectedMonth;
  const validDays = Array.from({ length: endDay }, (_, i) => i + 1);

  // Year options: 2018 → current year
  const yearOptions = Array.from({ length: currentYear - 2018 + 1 }, (_, i) => 2018 + i).reverse();

  const dayName = new Date(formYear, formMonth - 1, formDate).toLocaleDateString('en-US', { weekday: 'long' });

  function runAction(action: (formData: FormData) => Promise<ActionResult>) {
    return (formData: FormData) => {
      setMessage("");
      startTransition(async () => {
        const result = await action(formData);
        setMessage(result.message ?? (result.ok ? "Saved." : "Failed."));
        if (result.ok) {
          setEditingCardIndex(null);
          setEditingCashflowDay(null);
          router.refresh();
        }
      });
    };
  }

  const sortedTransactions = Object.entries(cashflowData.transactions).sort((a, b) => a[0].localeCompare(b[0]));
  
  const totalMoney = Object.values(cashflowData.transactions).reduce((sum, t) => sum + t.amount, 0);
  const totalMoneyColor = totalMoney < 0 ? "text-red-500" : "text-green-600";

  const editingCard = editingCardIndex !== null ? eventsData.cards[editingCardIndex] : null;

  return (
    <div className="min-h-screen bg-[#FDF9F1] font-[Arial,sans-serif] relative overflow-hidden">
      <TextPatternBackground />
      <AdminHeader />
      {!blobConfigured && (
        <div className="relative z-50 mx-4 mt-4 rounded-2xl border-2 border-red-500 bg-red-50 p-5 shadow-xl">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚨</span>
            <div>
              <p className="font-[Arial,sans-serif] text-base font-bold text-red-700">BLOB STORAGE NOT CONFIGURED — Data Will NOT Persist!</p>
              <p className="mt-1 font-[Arial,sans-serif] text-sm text-red-600">Any changes you make will be lost on the next page load. To fix this:</p>
              <ol className="mt-2 list-decimal pl-5 font-[Arial,sans-serif] text-sm text-red-600 space-y-1">
                <li>Go to <strong>Vercel Dashboard → Storage → your Blob store</strong></li>
                <li>Click the <strong>.env.local</strong> tab</li>
                <li>Copy the <strong>BLOB_READ_WRITE_TOKEN</strong> value</li>
                <li>Go to your <strong>Project → Settings → Environment Variables</strong></li>
                <li>Add <strong>BLOB_READ_WRITE_TOKEN</strong> with that value for all environments</li>
                <li><strong>Redeploy</strong> the project</li>
              </ol>
            </div>
          </div>
        </div>
      )}
      <main className="mx-auto max-w-7xl p-6 sm:p-12 relative z-10">
        <h1 className="mb-12 font-[Arial,sans-serif] text-5xl font-extrabold tracking-tight text-black sm:text-6xl text-center pt-8">
          Management Dashboard
        </h1>

      {/* MODAL */}
      {editingCardIndex !== null && editingCard && (
        <EventEditModal editingCardIndex={editingCardIndex} editingCard={editingCard} pending={pending} runAction={runAction} onClose={() => setEditingCardIndex(null)} />
      )}

      {/* CASHFLOW MODAL */}
      {editingCashflowDay !== null && cashflowData.transactions[editingCashflowDay] && (
        <CashflowEditModal editingCashflowDay={editingCashflowDay} cashflowData={cashflowData} pending={pending} runAction={runAction} onClose={() => setEditingCashflowDay(null)} />
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        {message && (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white/70 shadow-inner px-5 py-4 font-[Arial,sans-serif] text-sm font-bold">
            {message}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <EventsManagementPanel eventsData={eventsData} pending={pending} runAction={runAction} onEditCard={setEditingCardIndex} />

          <CashflowManagementPanel cashflowData={cashflowData} pending={pending} totalMoney={totalMoney} totalMoneyColor={totalMoneyColor} sortedTransactions={sortedTransactions} formYear={formYear} setFormYear={setFormYear} formMonth={formMonth} setFormMonth={setFormMonth} formDate={formDate} setFormDate={setFormDate} currentYear={currentYear} currentRealMonth={currentRealMonth} currentRealDate={currentRealDate} monthOptions={monthOptions} yearOptions={yearOptions} validDays={validDays} dayName={dayName} runAction={runAction} onEditCashflowDay={setEditingCashflowDay} />
        </div>
      </div>
      </main>
    </div>
  );
}
