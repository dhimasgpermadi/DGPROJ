export type DomainKey = "dataRequests" | "dataQuality" | "privacy" | "compliance" | "catalog";

export type HealthStatus = "healthy" | "attention" | "critical";

export type StatKey = "completed" | "overdue" | "sla" | "avgIgi" | "belowThreshold" | "kanwilAssessed";

export interface DomainMetric {
  key: DomainKey;
  href: string;
  available: boolean;
  score: number | null; // normalized 0-100
  previousScore: number | null; // yesterday's score, same normalization
  change: number | null; // points vs yesterday
  stats: { key: StatKey; value: string }[];
}

// Attention items carry raw data, not pre-formatted English text — the UI
// composes the sentence in the active language at render time.
export type AttentionItem =
  | { id: "overdue"; kind: "overdue"; href: string; count: number; maxDays: number | null }
  | { id: "dq-decline"; kind: "dqDecline"; href: string; count: number }
  | { id: "policy-unavailable"; kind: "policyUnavailable"; href: string; muted: true };

export type TopIssue =
  | { id: string; kind: "metric"; severity: "High" | "Medium" | "Low"; metricLabel: string; avg: number }
  | { id: string; kind: "overdue"; severity: "High" | "Medium" | "Low"; count: number };

export interface TrendPoint {
  month: string; // YYYY-MM — display label derived at render time in the active language
  score: number | null;
  requestVolume: number;
}

export interface KanwilHealthRow {
  code: string;
  name: string;
  score: number;
}

export interface GovernanceDashboard {
  health: {
    score: number | null;
    previousScore: number | null;
    change: number | null;
    status: HealthStatus;
    domainsIncluded: number;
    domainsTotal: number;
  };
  domains: Record<DomainKey, DomainMetric>;
  attentionItems: AttentionItem[];
  topIssues: TopIssue[];
  trends: TrendPoint[];
  kanwilRanking: KanwilHealthRow[];
  source: "sheets" | "sample" | "mixed";
  syncedAt: string;
}

// Provisional weights only — not yet an official business methodology.
// When a domain is unavailable, its weight is redistributed proportionally
// across the domains that do have live data (see computeHealthScore).
export const DOMAIN_WEIGHTS: Record<DomainKey, number> = {
  dataRequests: 0.3,
  dataQuality: 0.3,
  privacy: 0.15,
  compliance: 0.15,
  catalog: 0.1,
};

export const DOMAIN_ORDER: DomainKey[] = [
  "dataRequests",
  "dataQuality",
  "privacy",
  "compliance",
  "catalog",
];

export function computeHealthScore(
  domains: Record<DomainKey, DomainMetric>
): { score: number | null; domainsIncluded: number } {
  const available = DOMAIN_ORDER.filter((k) => domains[k].available && domains[k].score !== null);
  if (available.length === 0) return { score: null, domainsIncluded: 0 };
  const totalWeight = available.reduce((sum, k) => sum + DOMAIN_WEIGHTS[k], 0);
  const weighted = available.reduce(
    (sum, k) => sum + (domains[k].score as number) * DOMAIN_WEIGHTS[k],
    0
  );
  return {
    score: Math.round((weighted / totalWeight) * 10) / 10,
    domainsIncluded: available.length,
  };
}

export function healthStatus(score: number | null): HealthStatus {
  if (score === null) return "attention";
  if (score >= 80) return "healthy";
  if (score >= 60) return "attention";
  return "critical";
}

export const STATUS_COLOR: Record<HealthStatus, string> = {
  healthy: "#3F6B4C",
  attention: "#B8863C",
  critical: "#943530",
};

/** Normalizes an IGI score to a 0–100 scale assuming a practical ceiling of 10 — see METHODOLOGY_NOTE. */
export function normalizeIgiScore(avgIgi: number): number {
  return Math.min(100, Math.max(0, (avgIgi / 10) * 100));
}
