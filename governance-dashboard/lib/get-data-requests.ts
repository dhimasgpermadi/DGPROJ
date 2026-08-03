import { fetchSheetValues } from "@/lib/google-sheets";
import { parseDataRequestRows } from "@/lib/parse-data-requests";
import { DataRequestsResponse } from "@/lib/types";
import { isOverdue } from "@/lib/sla";
import { recordRequestsSnapshot } from "@/lib/history-snapshot";
import { requestsMetricsFrom } from "@/lib/home-insights";
import sampleData from "@/data/sample-data.json";

// Rows are appended to the sheet as new requests come in, so the last row is
// the most recently created request. Reverse to newest-first for display.
function newestFirst(requests: DataRequestsResponse["requests"]): DataRequestsResponse["requests"] {
  return [...requests].reverse();
}

export async function getDataRequests(): Promise<DataRequestsResponse> {
  try {
    const rawRows = await fetchSheetValues();
    const requests = parseDataRequestRows(rawRows);

    recordRequestsSnapshot(requestsMetricsFrom(requests, requests.filter(isOverdue).length));

    return {
      requests: newestFirst(requests),
      source: "sheets",
      syncedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("[data-requests] Falling back to sample data:", (err as Error).message);
    return {
      requests: newestFirst(sampleData as DataRequestsResponse["requests"]),
      source: "sample",
      syncedAt: new Date().toISOString(),
    };
  }
}
