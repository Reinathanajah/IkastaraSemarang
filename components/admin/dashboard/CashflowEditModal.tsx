"use client";

import { upsertCashflowTransaction, deleteCashflowTransaction } from "@/app/actions/dashboard";
import type { CashflowData } from "@/lib/types";
import { AdminInput } from "../AdminFormControls";
import type { ActionRunner } from "./types";

type CashflowEditModalProps = {
  editingCashflowDay: string;
  cashflowData: CashflowData;
  pending: boolean;
  runAction: ActionRunner;
  onClose: () => void;
};

export function CashflowEditModal({ editingCashflowDay, cashflowData, pending, runAction, onClose }: CashflowEditModalProps) {
  return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-md px-4">
          <div className="relative w-full max-w-md rounded-3xl border border-black/10 bg-white/80 p-8 shadow-2xl backdrop-blur-lg">
            <button 
              type="button" 
              onClick={() => onClose()}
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
  );
}
