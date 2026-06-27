"use client";

import { useState, useEffect, useTransition } from "react";
import { usePathname } from "next/navigation";
import { logoutAdmin } from "@/app/actions/auth";

export function AdminHeader() {
  const pathname = usePathname();
  const [time, setTime] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleString('id-ID', { 
      year: 'numeric', month: 'short', day: 'numeric', 
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).replace(/\./g, ':'));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const onLogout = () => {
    startTransition(async () => {
      await logoutAdmin();
      window.location.assign("/zigizega");
    });
  };

  return (
    <header className="flex flex-col sm:flex-row items-center justify-between bg-white/70 backdrop-blur-md px-8 py-4 shadow-sm border-b border-black/5 sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <a
          href="/zigizega"
          className={`font-[Arial,sans-serif] text-base font-bold transition-colors ${pathname === '/zigizega' ? 'text-black' : 'text-black/50 hover:text-black/80'}`}
        >
          Dashboard
        </a>
        <a
          href="/zigizega/activity"
          className={`font-[Arial,sans-serif] text-base font-bold transition-colors ${pathname === '/zigizega/activity' ? 'text-black' : 'text-black/50 hover:text-black/80'}`}
        >
          Activity
        </a>
      </div>

      <div className="flex items-center gap-6 mt-4 sm:mt-0">
        <span className="font-[Arial,sans-serif] text-sm text-black/70 font-bold tabular-nums">
          {time || "Loading..."}
        </span>
        <button
          onClick={onLogout}
          disabled={pending}
          className="font-[Arial,sans-serif] text-sm font-bold text-red-600 hover:text-red-400 transition-colors disabled:opacity-50"
        >
          {pending ? "..." : "Logout"}
        </button>
      </div>
    </header>
  );
}
