import { fetchSheetValues } from "@/lib/google-sheets";
import { parseDataRequestRows } from "@/lib/parse-data-requests";
import { DataRequestsResponse } from "@/lib/types";
import sampleData from "@/data/sample-data.json";

export async function getDataRequests(): Promise<DataRequestsResponse> {
  try {
    const rawRows = await fetchSheetValues();
    const requests = parseDataRequestRows(rawRows);
    return {
      requests,
      source: "sheets",
      syncedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("[data-requests] Falling back to sample data:", (err as Error).message);
    return {
      requests: sampleData as DataRequestsResponse["requests"],
      source: "sample",
      syncedAt: new Date().toISOString(),
    };
  }
}
