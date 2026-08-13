export type DomainKey = "dataRequests" | "dataQuality" | "privacy" | "compliance" | "catalog";

export type HealthStatus = "healthy" | "attention" | "critical";

export interface DomainMetric {
  key: DomainKey;
  label: string;
  href: string;
  available: boolean;
  score: number | null; // normalized 0-100
  change: number | null; // points vs yesterday
  stats: { label: string; value: string }[];
}

export interface AttentionItem {
  id: string;
  title: string;
  description: string;
  href: string;
  muted?: boolean; // true for "not available yet" placeholder items
}

export interface TopIssue {
  id: string;
  title: string;
  detail: string;
  severity: "High" | "Medium" | "Low";
}

export interface TrendPoint {
  month: string; // YYYY-MM
  monthLabel: string; // "Aug 2026"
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

export const METHODOLOGY_NOTE =
  "Governance Health is a weighted average of each connected domain's score (0–100). " +
  "Weights (Data Requests 30%, Data Quality 30%, Privacy 15%, Compliance 15%, Catalog 10%) are " +
  "provisional and not yet an official business methodology. Domains without a live data source " +
  "(currently Privacy, Compliance, Catalog) are excluded from the score entirely — not counted as " +
  "zero — until they're connected. Data Quality is normalized from the IGI score assuming a " +
  "practical ceiling of 10 per Kanwil, since SCORING_METHOD.md does not yet define an official scale.";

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

export const STATUS_LABEL: Record<HealthStatus, string> = {
  healthy: "HEALTHY",
  attention: "NEEDS ATTENTION",
  critical: "CRITICAL",
};

export const STATUS_COLOR: Record<HealthStatus, string> = {
  healthy: "#3F6B4C",
  attention: "#B8863C",
  critical: "#943530",
};

/** Normalizes an IGI score to a 0–100 scale assuming a practical ceiling of 10 — see METHODOLOGY_NOTE. */
export function normalizeIgiScore(avgIgi: number): number {
  return Math.min(100, Math.max(0, (avgIgi / 10) * 100));
}
