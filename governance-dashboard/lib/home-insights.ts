import { DataRequest, RegionQuality } from "@/lib/types";
import { slaStatus } from "@/lib/sla";
import { IgiMetricKey } from "@/lib/igi-summary";
import { RegionSnapshot, RequestsMetrics } from "@/lib/history-snapshot";

/** % of SLA-trackable requests (open, with a deadline) that are currently NOT overdue. Null if none trackable. */
export function computeSlaPct(requests: DataRequest[]): number | null {
  const trackable = requests.filter((r) => slaStatus(r).tone !== "none");
  if (trackable.length === 0) return null;
  const onTime = trackable.filter((r) => slaStatus(r).tone !== "over").length;
  return Math.round((onTime / trackable.length) * 1000) / 10;
}

/** Longest current SLA overrun, in days, among open requests. Null if nothing is overdue. */
export function maxOverdueDays(requests: DataRequest[]): number | null {
  const overdueDays = requests
    .map((r) => slaStatus(r))
    .filter((s) => s.tone === "over")
    .map((s) => Math.abs(s.daysRemaining ?? 0));
  return overdueDays.length > 0 ? Math.max(...overdueDays) : null;
}

const METRIC_KEYS: IgiMetricKey[] = [
  "duplicationScore",
  "pkbuCompletenessScore",
  "activeCompletenessScore",
  "inactiveCompletenessScore",
];

/** Count of Kanwil where at least one IGI sub-metric declined vs. yesterday. */
export function countDecliningRegions(
  today: RegionQuality[],
  yesterday: RegionSnapshot[] | undefined
): number {
  if (!yesterday || yesterday.length === 0) return 0;
  const byCode = new Map(yesterday.map((r) => [r.code, r]));
  let count = 0;
  for (const region of today) {
    const prev = byCode.get(region.code);
    if (!prev) continue;
    const declined = METRIC_KEYS.some((key) => {
      const curVal = region[key];
      const prevVal = prev[key];
      return curVal !== null && prevVal !== null && prevVal !== undefined && curVal < prevVal;
    });
    if (declined) count++;
  }
  return count;
}

export function requestsMetricsFrom(requests: DataRequest[], overdueCount: number): RequestsMetrics {
  return {
    total: requests.length,
    inProgress: requests.filter((r) => r.status === "in_progress").length,
    onHold: requests.filter((r) => r.status === "on_hold").length,
    disposed: requests.filter((r) => r.status === "disposed").length,
    done: requests.filter((r) => r.status === "done").length,
    overdue: overdueCount,
    slaPct: computeSlaPct(requests),
  };
}
