import { getDataQuality } from "@/lib/get-data-quality";
import DataQualityClient from "@/components/DataQualityClient";

export const revalidate = 300;

export default async function Page() {
  const initial = await getDataQuality();
  return <DataQualityClient initial={initial} />;
}
