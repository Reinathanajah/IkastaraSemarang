import { isAdminAuthenticated, isPentestAuthenticated } from "@/app/actions/auth";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { PentestUserDashboard } from "@/components/admin/PentestUserDashboard";
import { readCashflowData, readEventsData } from "@/lib/dashboard-data";
import { hasBlobStorage } from "@/lib/durable-store";

export const dynamic = "force-dynamic";

export default async function ZigizegaPage() {
  const adminAuthenticated = await isAdminAuthenticated();

  if (adminAuthenticated) {
    const [eventsData, cashflowData] = await Promise.all([readEventsData(), readCashflowData()]);
    return <AdminDashboard eventsData={eventsData} cashflowData={cashflowData} blobConfigured={hasBlobStorage()} initialDate={new Date().toISOString().slice(0, 10)} />;
  }

  if (await isPentestAuthenticated()) return <PentestUserDashboard />;

  return <LoginScreen />;
}
