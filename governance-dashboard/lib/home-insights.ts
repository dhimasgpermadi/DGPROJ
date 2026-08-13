import { DataRequest, RegionQuality } from "@/lib/types";
import { slaStatus } from "@/lib/sla";
import { METRIC_LABEL, IgiMetricKey } from "@/lib/igi-summary";
import { RegionSnapshot, RequestsMetrics } from "@/lib/history-snapshot";

export interface Delta {
  value: number;
  direction: "up" | "down" | "flat";
}

export function computeDelta(current: number, previous: number | undefined): Delta | null {
  if (previous === undefined) return null;
  const value = current - previous;
  return { value, direction: value > 0 ? "up" : value < 0 ? "down" : "flat" };
}

export interface SlaAlerts {
  nearingCount: number;
}

export function computeSlaAlerts(requests: DataRequest[]): SlaAlerts {
  return { nearingCount: requests.filter((r) => slaStatus(r).tone === "warn").length };
}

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

const METRIC_KEYS: IgiMetricKey[] = [
  "duplicationScore",
  "pkbuCompletenessScore",
  "activeCompletenessScore",
  "inactiveCompletenessScore",
];

export interface RegionRegression {
  metricLabel: string;
  regionName: string;
  regionCode: string;
  drop: number;
}

/** Finds the single largest metric decline (any region, any sub-score) vs. yesterday. */
export function findLargestRegionRegression(
  today: RegionQuality[],
  yesterday: RegionSnapshot[] | undefined
): RegionRegression | null {
  if (!yesterday || yesterday.length === 0) return null;
  const byCode = new Map(yesterday.map((r) => [r.code, r]));

  let worst: RegionRegression | null = null;
  for (const region of today) {
    const prev = byCode.get(region.code);
    if (!prev) continue;
    for (const key of METRIC_KEYS) {
      const curVal = region[key];
      const prevVal = prev[key];
      if (curVal === null || prevVal === null || prevVal === undefined) continue;
      const drop = prevVal - curVal;
      if (drop > 0 && (!worst || drop > worst.drop)) {
        worst = {
          metricLabel: METRIC_LABEL[key],
          regionName: region.name,
          regionCode: region.code,
          drop,
        };
      }
    }
  }
  return worst;
}

export function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 11) return "Good morning";
  if (hour < 15) return "Good afternoon";
  if (hour < 19) return "Good evening";
  return "Good evening";
}

export interface DailyBriefInput {
  avgIgi: number;
  avgIgiDelta: Delta | null;
  best: { name: string; code: string; igiScore: number };
  worst: { name: string; code: string; igiScore: number };
  weakestLabel: string;
}

/** Templated (rule-based) brief — no external AI call, just real numbers in plain English. */
export function buildDailyBrief(input: DailyBriefInput): string[] {
  const { avgIgi, avgIgiDelta, best, worst, weakestLabel } = input;

  let trend: string;
  if (!avgIgiDelta) {
    trend = `Overall data governance performance is being tracked for the first time today. Average IGI Score is ${avgIgi.toFixed(2)}.`;
  } else if (avgIgiDelta.direction === "flat") {
    trend = `Overall data governance performance remains stable. Average IGI Score is ${avgIgi.toFixed(2)}, unchanged compared to yesterday.`;
  } else {
    const word = avgIgiDelta.direction === "up" ? "increased" : "decreased";
    trend = `Overall data governance performance remains ${
      avgIgiDelta.direction === "up" ? "stable" : "under pressure"
    }. Average IGI Score is ${avgIgi.toFixed(2)}, ${word} by ${Math.abs(avgIgiDelta.value).toFixed(2)} compared to yesterday.`;
  }

  return [
    trend,
    `${best.name} (${best.code}) continues to lead with a score of ${best.igiScore.toFixed(2)}.`,
    `${worst.name} (${worst.code}) shows the lowest performance and should be the primary focus for improvement.`,
    `${weakestLabel} is the main area that needs attention as it consistently drags down the overall IGI performance.`,
  ];
}

export interface ActivityItem {
  id: string;
  memoNumber: string;
  subject: string | null;
  status: DataRequest["status"];
  date: string;
  relativeLabel: string;
}

function relativeDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const dayMs = 86400000;
  const diffDays = Math.round(
    (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) /
      dayMs
  );
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

/** Approximates a "recent activity" feed from the most relevant date field per request status. */
export function buildRecentActivities(requests: DataRequest[], limit: number): ActivityItem[] {
  const items: ActivityItem[] = [];
  for (const r of requests) {
    const date =
      (r.status === "done" ? r.endDate ?? r.dispositionDate : null) ??
      (r.status === "disposed" ? r.dispositionDate : null) ??
      (r.status === "in_progress" || r.status === "on_hold" ? r.startDate : null) ??
      r.requestDate;
    if (!date) continue;
    items.push({
      id: r.id,
      memoNumber: r.memoNumber,
      subject: r.subject,
      status: r.status,
      date,
      relativeLabel: relativeDayLabel(date),
    });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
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
