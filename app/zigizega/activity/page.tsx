import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/app/actions/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { TextPatternBackground } from "@/components/admin/TextPatternBackground";
import { readActivityData } from "@/lib/activity-data";
import { ActivityActions } from "@/components/admin/ActivityActions";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    redirect("/zigizega");
  }

  const logs = await readActivityData();

  return (
    <div className="min-h-screen bg-[#FDF9F1] font-[Arial,sans-serif] relative overflow-hidden print:bg-white">
      <div className="print:hidden">
        <TextPatternBackground />
      </div>
      <div className="print:hidden">
        <AdminHeader />
      </div>
      <main className="mx-auto max-w-7xl p-6 sm:p-12 relative z-10 print:p-0">
        <h1 className="mb-10 font-[Arial,sans-serif] text-4xl font-extrabold tracking-tight text-black sm:text-5xl text-center pt-8 print:pt-0 print:mb-4">
          Activity Log
        </h1>

        <div className="bg-white/80 border border-black/10 rounded-3xl p-6 sm:p-10 shadow-sm max-w-4xl mx-auto print:border-none print:shadow-none print:bg-transparent print:p-0">
          <ActivityActions />
          
          {logs.length === 0 ? (
            <p className="text-center text-black/50 font-medium">Belum ada aktivitas.</p>
          ) : (
            <ul className="space-y-4">
              {logs.map((log, i) => {
                const timestampDate = new Date(log.timestamp);
                const timeStr = timestampDate.toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace('.', ':');
                const dateStr = timestampDate.toLocaleString('en-US', { day: 'numeric', month: 'short' });

                const prefix = log.type === 'cash' ? 'Cash' : 'Event';

                return (
                  <li key={i} className="pb-4 border-b border-black/5 last:border-0 last:pb-0 leading-relaxed text-sm sm:text-base">
                    <span className="text-black">
                      {prefix} {log.entityName} {log.action} pada {timeStr} {dateStr} :
                    </span>
                    <span className="font-[Arial,sans-serif] font-bold text-red-600 normal-case ml-2">
                      {log.details}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
