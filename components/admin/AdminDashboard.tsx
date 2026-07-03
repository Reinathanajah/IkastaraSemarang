"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { addEventCard, updateEventCard, deleteEventCard, deleteEventImage, upsertCashflowTransaction, deleteCashflowTransaction, updateCashflowMeta } from "@/app/actions/dashboard";
import { logoutAdmin } from "@/app/actions/auth";
import type { CashflowData, EventsData, EventCard } from "@/lib/types";
import { AdminHeader } from "./AdminHeader";
import { TextPatternBackground } from "./TextPatternBackground";

type ActionResult = {
  ok: boolean;
  message?: string;
};

function DragDropInput({ name, label, accept, multiple = false }: { name: string, label: string, accept: string, multiple?: boolean }) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Generate object URLs for previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
    
    // Cleanup function to revoke object URLs
    return () => {
      newPreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const syncInputFiles = (newFiles: File[]) => {
    setFiles(newFiles);
    if (inputRef.current) {
      const dt = new DataTransfer();
      newFiles.forEach(f => dt.items.add(f));
      inputRef.current.files = dt.files;
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      syncInputFiles(multiple ? [...files, ...droppedFiles] : droppedFiles);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      syncInputFiles(multiple ? [...files, ...selectedFiles] : selectedFiles);
    }
  };

  const removeFile = (e: React.MouseEvent, indexToRemove: number) => {
    e.stopPropagation();
    e.preventDefault();
    const newFiles = files.filter((_, i) => i !== indexToRemove);
    syncInputFiles(newFiles);
  };

  return (
    <div className="block font-[Arial,sans-serif]">
      <span className="mb-1 block text-sm font-bold text-black/70">{label}</span>
      <div 
        className={`relative flex flex-col items-center justify-center w-full min-h-[6rem] p-4 rounded-2xl border-2 border-dashed transition-all ${dragActive ? 'border-black bg-black/5' : 'border-black/20 bg-white/70 hover:bg-white/90 hover:border-black/40'} ${files.length === 0 ? 'cursor-pointer' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={(e) => {
          if (files.length === 0) inputRef.current?.click();
        }}
      >
        <input 
          ref={inputRef}
          type="file" 
          name={name} 
          accept={accept} 
          multiple={multiple} 
          onChange={handleChange}
          className="hidden" 
        />
        {files.length > 0 ? (
          <div className="w-full">
            <div className="flex flex-wrap gap-4 mb-4 justify-center">
              {previews.map((preview, i) => (
                <div key={`${files[i].name}-${i}`} className="relative group w-24 h-24 rounded-lg overflow-hidden border border-black/10 shadow-sm bg-black/5 flex items-center justify-center">
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={(e) => removeFile(e, i)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                  >
                    ×
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[9px] px-1 truncate py-0.5">
                    {files[i].name}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-2">
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="text-xs font-bold text-black/60 bg-black/5 px-3 py-1.5 rounded-full hover:bg-black/10 transition-colors"
              >
                + Add more images
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center pointer-events-none">
            <p className="font-bold text-sm text-black/60">Click or drag files here</p>
            <p className="text-xs text-black/40 mt-1">Accepts <i className="italic">{accept.replace(/image\//g, '').replace(/,/g, ', ')}</i></p>
          </div>
        )}
      </div>
    </div>
  );
}

type AdminDashboardProps = {
  eventsData: EventsData;
  cashflowData: CashflowData;
  blobConfigured: boolean;
};

function dateInputValue(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

export function AdminDashboard({ eventsData, cashflowData, blobConfigured }: AdminDashboardProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [editingCardIndex, setEditingCardIndex] = useState<number | null>(null);
  const [editingCashflowDay, setEditingCashflowDay] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();
  const currentRealMonth = new Date().getMonth() + 1;
  const currentRealDate = new Date().getDate();

  const [formYear, setFormYear] = useState(currentYear);
  const [formMonth, setFormMonth] = useState(currentRealMonth);
  const [formDate, setFormDate] = useState(currentRealDate);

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
  
  const totalMoney = cashflowData.startingBalance + Object.values(cashflowData.transactions).reduce((sum, t) => sum + t.amount, 0);
  const latestTx = sortedTransactions.length > 0 ? sortedTransactions[sortedTransactions.length - 1][1] : null;
  const isLatestNegative = latestTx ? latestTx.amount < 0 : false;
  const totalMoneyColor = isLatestNegative ? "text-orange-500" : "text-green-600";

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-md px-4 py-8">
          <div className="relative w-full max-w-4xl max-h-[95vh] overflow-y-auto rounded-3xl border border-black/10 bg-white/80 p-6 sm:p-8 shadow-2xl backdrop-blur-lg">
            <button 
              type="button" 
              onClick={() => setEditingCardIndex(null)}
              className="absolute right-6 top-6 z-10 text-black/50 hover:text-black bg-white/50 rounded-full p-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <h2 className="mb-6 font-[Arial,sans-serif] text-2xl font-bold text-black">Edit Event Card</h2>
            <form action={runAction(updateEventCard)} className="font-[Arial,sans-serif]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Left Column */}
                <div className="space-y-4">
                  <input type="hidden" name="index" value={editingCardIndex} />
                  <input type="hidden" name="imgStr" value={editingCard.img} />
                  <AdminInput label="Event Title" name="title" defaultValue={editingCard.title} required />
                  <AdminInput label="Event Date" name="eventDate" type="date" defaultValue={dateInputValue(editingCard.eventDate)} />
                  <div className="block">
                    <span className="mb-1 block text-sm font-bold text-black/70">Registration</span>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <input type="date" name="registrationStart" defaultValue={dateInputValue(editingCard.registrationStart)} className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                      <span className="hidden sm:inline font-bold text-black/50">-</span>
                      <input type="date" name="registrationEnd" defaultValue={dateInputValue(editingCard.registrationEnd)} className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                    </div>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold text-black/70">Event Description</span>
                    <textarea
                      name="description"
                      rows={4}
                      defaultValue={editingCard.description || ""}
                      className="w-full resize-none rounded-2xl border border-black/15 bg-white/70 px-4 py-3 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
                    />
                  </label>
                  
                  <AdminInput label="Form URL (for Google Form / Registration)" name="formUrl" defaultValue={editingCard.formUrl || ""} />
                </div>
                
                {/* Right Column */}
                <div className="space-y-4 lg:border-l lg:border-black/10 lg:pl-8">
                  <div className="pt-2">
                    <DragDropInput name="images" label="Add more images carousel" accept="image/jpeg, image/png, image/webp, image/avif" multiple={true} />
                  </div>
                  
                  {editingCard.carouselImages && editingCard.carouselImages.length > 0 && (
                    <div className="mt-4 space-y-3 font-[Arial,sans-serif]">
                      <h3 className="font-[Arial,sans-serif] text-sm font-normal italic text-black">Delete carousel images</h3>
                      <div className="max-h-[200px] overflow-y-auto space-y-2 pr-2 border border-black/5 rounded-xl bg-black/5 p-2">
                        {editingCard.carouselImages.map((img, i) => (
                          <div key={`${img}-${i}`} className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-2 text-sm shadow-sm gap-4">
                            <div className="w-20 h-12 overflow-hidden rounded bg-black/5 shrink-0 flex items-center justify-center">
                              <img src={img} alt={`Carousel image ${i + 1}`} className="max-w-full max-h-full object-contain" />
                            </div>
                            <button 
                              type="button" 
                              onClick={() => {
                                const fd = new FormData();
                                fd.append('eventIndex', String(editingCardIndex));
                                fd.append('imageUrl', img);
                                runAction(deleteEventImage)(fd);
                              }}
                              disabled={pending} 
                              className="font-bold text-red-600 hover:opacity-60 transition-opacity shrink-0 text-xs px-2 py-1 rounded bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-center space-x-6 pt-8 pb-4 lg:pb-0 border-t border-black/10 mt-6 lg:border-none lg:mt-auto">
                    <button
                      type="submit"
                      disabled={pending}
                      className="font-[Arial,sans-serif] text-base font-bold text-green-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                    >
                      {pending ? "Saving..." : "Update"}
                    </button>
                    <button
                      formAction={runAction(deleteEventCard)}
                      disabled={pending}
                      className="font-[Arial,sans-serif] text-base font-bold text-red-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CASHFLOW MODAL */}
      {editingCashflowDay !== null && cashflowData.transactions[editingCashflowDay] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-md px-4">
          <div className="relative w-full max-w-md rounded-3xl border border-black/10 bg-white/80 p-8 shadow-2xl backdrop-blur-lg">
            <button 
              type="button" 
              onClick={() => setEditingCashflowDay(null)}
              className="absolute right-6 top-6 text-black/50 hover:text-black"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <h2 className="mb-6 font-[Arial,sans-serif] text-2xl font-bold text-black">Edit Cashflow Entry</h2>
            <form action={runAction(upsertCashflowTransaction)} className="space-y-4 font-[Arial,sans-serif]">
              <input type="hidden" name="year" value={editingCashflowDay.includes('-') ? editingCashflowDay.split('-')[0] : cashflowData.year} />
              <input type="hidden" name="month" value={editingCashflowDay.includes('-') ? editingCashflowDay.split('-')[1] : cashflowData.month} />
              <input type="hidden" name="date" value={editingCashflowDay.includes('-') ? editingCashflowDay.split('-')[2] : editingCashflowDay} />
              <input type="hidden" name="sign" value="1" />
              <input type="hidden" name="dateKey" value={editingCashflowDay} />
              <AdminInput label="Amount (use - for expense)" name="amount" type="number" defaultValue={cashflowData.transactions[editingCashflowDay].amount} required />
              <label className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Description</span>
                <input
                  name="desc"
                  required
                  defaultValue={cashflowData.transactions[editingCashflowDay].desc}
                  className="w-full resize-none rounded-2xl border border-black/15 bg-white/70 px-4 h-14 text-base shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal text-black"
                  placeholder="Penerimaan iuran kas bulanan..."
                />
              </label>
              
              <div className="flex justify-center space-x-6 mt-6">
                <button
                  type="submit"
                  disabled={pending}
                  className="font-[Arial,sans-serif] text-base font-bold text-green-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                >
                  {pending ? "Saving..." : "Update"}
                </button>
                <button
                  formAction={runAction(deleteCashflowTransaction)}
                  disabled={pending}
                  className="font-[Arial,sans-serif] text-base font-bold text-red-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        {message && (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white/70 shadow-inner px-5 py-4 font-[Arial,sans-serif] text-sm font-bold">
            {message}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/55 p-8 shadow-[0_40px_120px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
            <h2 className="font-[Arial,sans-serif] text-2xl font-bold tracking-normal text-black">
              Event Registration
            </h2>
            <p className="mt-2 font-[Arial,sans-serif] text-sm leading-6 text-black/60">
              Add event cards and modal carousel images for the public homepage.
            </p>

            <form action={runAction(addEventCard)} className="mt-8 space-y-4 font-[Arial,sans-serif]">
              <AdminInput label="Event Title" name="title" placeholder="Bukber Ikastara Semarang 2025" required />
              <AdminInput label="Event Date" name="eventDate" type="date" />
              <div className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Registration</span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input type="date" name="registrationStart" className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                  <span className="hidden sm:inline font-bold text-black/50">-</span>
                  <input type="date" name="registrationEnd" className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                </div>
              </div>
              <label className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Event Description</span>
                <textarea
                  name="description"
                  rows={4}
                  className="w-full resize-none rounded-2xl border border-black/15 bg-white/70 px-4 py-3 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
                />
              </label>
              
              <AdminInput label="Form URL (for Google Form / Registration)" name="formUrl" />
              
              <div className="pt-4 border-t border-black/10">
                <DragDropInput name="images" label="Carousel Images" accept="image/jpeg, image/png, image/webp, image/avif" multiple={true} />
              </div>
              
              <AdminButton pending={pending}>Add Event Card</AdminButton>
            </form>

            <div className="mt-8 space-y-3 border-t border-black/20 pt-6 font-[Arial,sans-serif]">
              <h3 className="font-[Arial,sans-serif] text-base font-normal italic text-black">Latest Update</h3>
              {eventsData.cards.map((card, index) => (
                <button 
                  key={`${card.title}-${index}`}
                  type="button"
                  onClick={() => setEditingCardIndex(index)}
                  className="w-full text-left rounded-2xl border border-black/10 bg-white/60 shadow-sm p-4 text-sm transition-all hover:bg-white/80 hover:shadow-md cursor-pointer"
                >
                  <p className="font-bold text-black">{card.title}</p>
                  {card.eventDate && <p className="mt-1 text-black/55">Date: {dateInputValue(card.eventDate)}</p>}
                </button>
              ))}
            </div>
          </section>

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

            {/* Meta: displayed month/year/startingBalance */}
            <form action={runAction(updateCashflowMeta)} className="mt-6 space-y-3 font-[Arial,sans-serif] border border-black/10 rounded-2xl p-4 bg-white/40">
              <p className="text-xs font-bold text-black/50 uppercase tracking-widest">Homepage Calendar Settings</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-black/60">Displayed Year</span>
                  <select
                    name="year"
                    defaultValue={cashflowData.year}
                    className="h-12 w-full rounded-2xl border border-black/15 bg-white/70 px-3 text-sm text-center text-black shadow-inner outline-none transition focus:border-black focus:bg-white appearance-none cursor-pointer"
                  >
                    {Array.from({ length: new Date().getFullYear() - 2018 + 1 }, (_, i) => 2018 + i).reverse().map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-black/60">Displayed Month</span>
                  <select
                    name="month"
                    defaultValue={cashflowData.month}
                    className="h-12 w-full rounded-2xl border border-black/15 bg-white/70 px-3 text-sm text-center text-black shadow-inner outline-none transition focus:border-black focus:bg-white appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                      <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('en-US', { month: 'long' })}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-black/60">Starting Balance (Rp)</span>
                  <input
                    name="startingBalance"
                    type="number"
                    defaultValue={cashflowData.startingBalance}
                    className="h-12 w-full rounded-2xl border border-black/15 bg-white/70 px-3 text-sm text-black shadow-inner outline-none transition focus:border-black focus:bg-white"
                  />
                </label>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={pending}
                  className="font-[Arial,sans-serif] text-xs font-bold text-blue-600 bg-transparent hover:opacity-60 transition-opacity disabled:opacity-50 disabled:cursor-wait"
                >
                  {pending ? "Saving..." : "Update Calendar Settings"}
                </button>
              </div>
            </form>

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
                      onClick={() => setEditingCashflowDay(day)}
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
        </div>
      </div>
      </main>
    </div>
  );
}

function AdminInput({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-black/70">{label}</span>
      <input
        {...props}
        placeholder={props.placeholder || label}
        className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
      />
    </label>
  );
}

function AdminButton({
  children,
  pending
}: {
  children: ReactNode;
  pending: boolean;
}) {
  return (
    <div className="flex justify-center mt-2">
      <button
        type="submit"
        disabled={pending}
        className="h-12 px-5 font-[Arial,sans-serif] text-base font-normal text-red-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
      >
        {pending ? "Saving..." : children}
      </button>
    </div>
  );
}
