import { RegionQuality } from "@/lib/types";

export type IgiMetricKey =
  | "duplicationScore"
  | "pkbuCompletenessScore"
  | "activeCompletenessScore"
  | "inactiveCompletenessScore";

// Official terminology per SCORING_METHOD.md — must not be translated.
export const METRIC_LABEL: Record<IgiMetricKey, string> = {
  duplicationScore: "Duplicate Score",
  pkbuCompletenessScore: "PK/BU Score",
  activeCompletenessScore: "TK Aktif Score",
  inactiveCompletenessScore: "TK Nonaktif Score",
};

// Priority Matrix — SCORING_METHOD.md §12 (keyed by weakest metric).
const METRIC_PRIORITY: Record<IgiMetricKey, string> = {
  duplicationScore: "Critical",
  pkbuCompletenessScore: "High",
  activeCompletenessScore: "High",
  inactiveCompletenessScore: "Medium",
};

const METRIC_KEYS: IgiMetricKey[] = [
  "duplicationScore",
  "pkbuCompletenessScore",
  "activeCompletenessScore",
  "inactiveCompletenessScore",
];

export interface KanwilRef {
  code: string;
  name: string;
  igiScore: number;
}

export interface MetricStat {
  key: IgiMetricKey;
  label: string;
  avg: number;
  priority: string;
}

export interface IgiExecutiveSummary {
  kanwilCount: number;
  avgIgi: number;
  best: KanwilRef;
  worst: KanwilRef;
  gap: number;
  strongest: MetricStat;
  weakest: MetricStat;
}

function average(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/** Builds the Executive Summary entirely from the current dataset — no hardcoded figures. */
export function buildIgiExecutiveSummary(regions: RegionQuality[]): IgiExecutiveSummary | null {
  const scored = regions.filter(
    (r): r is RegionQuality & { igiScore: number } => r.igiScore !== null
  );
  if (scored.length === 0) return null;

  const avgIgi = average(scored.map((r) => r.igiScore));
  const best = scored.reduce((a, b) => (b.igiScore > a.igiScore ? b : a));
  const worst = scored.reduce((a, b) => (b.igiScore < a.igiScore ? b : a));

  const metricStats: MetricStat[] = METRIC_KEYS.map((key) => {
    const values = regions.map((r) => r[key]).filter((v): v is number => v !== null);
    return {
      key,
      label: METRIC_LABEL[key],
      avg: values.length ? average(values) : 0,
      priority: METRIC_PRIORITY[key],
    };
  });

  const strongest = metricStats.reduce((a, b) => (b.avg > a.avg ? b : a));
  const weakest = metricStats.reduce((a, b) => (b.avg < a.avg ? b : a));

  return {
    kanwilCount: scored.length,
    avgIgi,
    best: { code: best.code, name: best.name, igiScore: best.igiScore },
    worst: { code: worst.code, name: worst.name, igiScore: worst.igiScore },
    gap: best.igiScore - worst.igiScore,
    strongest,
    weakest,
  };
}
