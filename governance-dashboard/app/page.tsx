import { getDataRequests } from "@/lib/get-data-requests";
import { getDataQuality } from "@/lib/get-data-quality";
import { getYesterdaySnapshot } from "@/lib/history-snapshot";
import HomeClient from "@/components/HomeClient";

export const revalidate = 300;

export default async function Page() {
  const [initialRequests, initialQuality] = await Promise.all([getDataRequests(), getDataQuality()]);
  const yesterday = getYesterdaySnapshot();

  return (
    <HomeClient initialRequests={initialRequests} initialQuality={initialQuality} yesterday={yesterday} />
  );
}
