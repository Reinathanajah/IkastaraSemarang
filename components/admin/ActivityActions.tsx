"use client";

import { useState, useTransition } from "react";
import { clearActivityLog } from "@/app/actions/activity";

export function ActivityActions() {
  const [showModal, setShowModal] = useState(false);
  const [pending, startTransition] = useTransition();

  const handlePrint = () => {
    window.print();
  };

  const handleClear = () => {
    startTransition(async () => {
      await clearActivityLog();
      setShowModal(false);
    });
  };

  return (
    <>
      <div className="flex justify-center sm:justify-end gap-6 mb-4 print:hidden">
        <button 
          onClick={handlePrint}
          className="font-[Arial,sans-serif] font-normal text-sm hover:opacity-70 transition-opacity"
          style={{ color: '#000080' }} // Navy blue
        >
          Export Log
        </button>
        <button 
          onClick={() => setShowModal(true)}
          className="font-[Arial,sans-serif] font-normal text-sm text-red-600 hover:opacity-70 transition-opacity"
        >
          Reset Log
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm px-4 print:hidden">
          <div className="w-full max-w-[16rem] rounded-3xl border border-white/50 bg-white/30 p-6 shadow-2xl backdrop-blur-xl">
            <h2 className="mb-6 font-[Arial,sans-serif] text-lg font-bold text-center text-black">Delete Log?</h2>
            <div className="flex justify-center gap-6 mt-2">
              <button 
                onClick={() => setShowModal(false)}
                disabled={pending}
                className="font-[Arial,sans-serif] text-sm font-bold text-black/60 hover:text-black transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleClear}
                disabled={pending}
                className="font-[Arial,sans-serif] text-sm font-bold text-red-600 hover:text-red-800 transition-colors"
              >
                {pending ? "..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
