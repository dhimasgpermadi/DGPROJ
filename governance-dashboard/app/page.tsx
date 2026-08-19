import { getGovernanceDashboard } from "@/lib/get-governance-dashboard";
import GovernanceDashboardClient from "@/components/GovernanceDashboardClient";

export const revalidate = 300;

export default async function Page() {
  const initial = await getGovernanceDashboard();
  return <GovernanceDashboardClient initial={initial} />;
}
