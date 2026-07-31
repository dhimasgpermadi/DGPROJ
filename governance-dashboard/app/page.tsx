import { getDataRequests } from "@/lib/get-data-requests";
import DashboardClient from "@/components/DashboardClient";

export default async function Page() {
  const initial = await getDataRequests();
  return <DashboardClient initial={initial} />;
}
