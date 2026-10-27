import { isAdminAuthenticated } from "@/app/actions/auth";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { readCashflowData, readEventsData } from "@/lib/dashboard-data";
import { hasBlobStorage } from "@/lib/durable-store";

export const dynamic = "force-dynamic";

export default async function ZigizegaPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <LoginScreen />;
  }

  const [eventsData, cashflowData] = await Promise.all([readEventsData(), readCashflowData()]);
  return <AdminDashboard eventsData={eventsData} cashflowData={cashflowData} blobConfigured={hasBlobStorage()} initialDate={new Date().toISOString().slice(0, 10)} />;
}
