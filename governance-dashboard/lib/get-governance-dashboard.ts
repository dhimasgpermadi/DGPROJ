import { getDataRequests } from "@/lib/get-data-requests";
import { getDataQuality } from "@/lib/get-data-quality";
import { getYesterdaySnapshot } from "@/lib/history-snapshot";
import {
  recordMonthlyHealth,
  getMonthlyHealthHistory,
  getPreviousMonthScore,
} from "@/lib/health-history";
import {
  computeSlaPct,
  maxOverdueDays,
  countDecliningRegions,
} from "@/lib/home-insights";
import { isOverdue } from "@/lib/sla";
import { buildIgiExecutiveSummary, computeMetricStats } from "@/lib/igi-summary";
import { DataRequest } from "@/lib/types";
import {
  DomainKey,
  DomainMetric,
  AttentionItem,
  TopIssue,
  TrendPoint,
  KanwilHealthRow,
  GovernanceDashboard,
  computeHealthScore,
  healthStatus,
  normalizeIgiScore,
} from "@/lib/governance-health";

function requestVolumeByMonth(requests: DataRequest[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of requests) {
    if (!r.requestDate) continue;
    const month = r.requestDate.slice(0, 7);
    map.set(month, (map.get(month) ?? 0) + 1);
  }
  return map;
}

function unavailableDomain(key: DomainKey): DomainMetric {
  return { key, href: "#", available: false, score: null, previousScore: null, change: null, stats: [] };
}

const SEVERITY_RANK: Record<TopIssue["severity"], number> = { High: 3, Medium: 2, Low: 1 };
const DOC_TO_DISPLAY_SEVERITY: Record<string, TopIssue["severity"]> = {
  Critical: "High",
  High: "Medium",
  Medium: "Low",
};

export async function getGovernanceDashboard(): Promise<GovernanceDashboard> {
  const [dataRequests, dataQuality] = await Promise.all([getDataRequests(), getDataQuality()]);
  const yesterday = getYesterdaySnapshot();

  // ---- Data Requests domain (real) ----
  const overdueCount = dataRequests.requests.filter(isOverdue).length;
  const doneCount = dataRequests.requests.filter((r) => r.status === "done").length;
  const slaPct = computeSlaPct(dataRequests.requests);
  const slaPctYesterday = yesterday?.requests?.slaPct ?? null;
  const requestsChange =
    slaPct !== null && slaPctYesterday !== null
      ? Math.round((slaPct - slaPctYesterday) * 10) / 10
      : null;

  const dataRequestsDomain: DomainMetric = {
    key: "dataRequests",
    href: "/data-requests",
    available: true,
    score: slaPct,
    previousScore: slaPctYesterday,
    change: requestsChange,
    stats: [
      { key: "completed", value: String(doneCount) },
      { key: "overdue", value: String(overdueCount) },
      { key: "sla", value: slaPct !== null ? `${slaPct}%` : "—" },
    ],
  };

  // ---- Data Quality domain (real) ----
  const igiSummary = buildIgiExecutiveSummary(dataQuality.igi);
  const dqScore = igiSummary ? Math.round(normalizeIgiScore(igiSummary.avgIgi) * 10) / 10 : null;
  const assessedCount = dataQuality.igi.filter((r) => r.igiScore !== null).length;
  const belowThresholdCount = dataQuality.igi.filter(
    (r) => r.igiScore !== null && r.igiScore < 5
  ).length;

  const dqScoreYesterday =
    yesterday?.quality?.avgIgi !== undefined
      ? Math.round(normalizeIgiScore(yesterday.quality.avgIgi) * 10) / 10
      : null;
  const dqChange =
    dqScore !== null && dqScoreYesterday !== null
      ? Math.round((dqScore - dqScoreYesterday) * 10) / 10
      : null;

  const dataQualityDomain: DomainMetric = {
    key: "dataQuality",
    href: "/data-quality",
    available: igiSummary !== null,
    score: dqScore,
    previousScore: dqScoreYesterday,
    change: dqChange,
    stats: igiSummary
      ? [
          { key: "avgIgi", value: igiSummary.avgIgi.toFixed(2) },
          { key: "belowThreshold", value: `${belowThresholdCount} / ${assessedCount}` },
          { key: "kanwilAssessed", value: `${assessedCount} / ${assessedCount}` },
        ]
      : [],
  };

  const domains: Record<DomainKey, DomainMetric> = {
    dataRequests: dataRequestsDomain,
    dataQuality: dataQualityDomain,
    privacy: unavailableDomain("privacy"),
    compliance: unavailableDomain("compliance"),
    catalog: unavailableDomain("catalog"),
  };

  const { score: healthScore, domainsIncluded } = computeHealthScore(domains);
  const status = healthStatus(healthScore);
  const previousMonthScore = getPreviousMonthScore();
  const healthChange =
    healthScore !== null && previousMonthScore !== null
      ? Math.round((healthScore - previousMonthScore) * 10) / 10
      : null;

  // ---- Attention items (real only; raw data, formatted in the active language at render time) ----
  const attentionItems: AttentionItem[] = [];
  if (overdueCount > 0) {
    attentionItems.push({
      id: "overdue",
      kind: "overdue",
      href: "/data-requests?filter=overdue",
      count: overdueCount,
      maxDays: maxOverdueDays(dataRequests.requests),
    });
  }
  const decliningCount = countDecliningRegions(dataQuality.igi, yesterday?.quality?.regions);
  if (decliningCount > 0) {
    attentionItems.push({ id: "dq-decline", kind: "dqDecline", href: "/data-quality", count: decliningCount });
  }
  attentionItems.push({ id: "policy-unavailable", kind: "policyUnavailable", href: "#", muted: true });

  // ---- Top governance issues (real: weakest IGI sub-metrics + SLA overruns) ----
  const topIssues: TopIssue[] = [];
  if (dataQuality.igi.length > 0) {
    const weak = computeMetricStats(dataQuality.igi)
      .filter((m) => m.avg < 3)
      .sort((a, b) => a.avg - b.avg);
    for (const m of weak) {
      topIssues.push({
        id: `metric-${m.key}`,
        kind: "metric",
        metricLabel: m.label,
        avg: m.avg,
        severity: DOC_TO_DISPLAY_SEVERITY[m.priority] ?? "Medium",
      });
    }
  }
  if (overdueCount > 0) {
    topIssues.push({
      id: "overdue-issue",
      kind: "overdue",
      count: overdueCount,
      severity: overdueCount >= 5 ? "High" : "Medium",
    });
  }
  topIssues.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  // ---- Kanwil ranking (real, from Data Quality — the only domain tracked per-Kanwil) ----
  const kanwilRanking: KanwilHealthRow[] = dataQuality.igi
    .filter((r): r is typeof r & { igiScore: number } => r.igiScore !== null)
    .sort((a, b) => b.igiScore - a.igiScore)
    .slice(0, 5)
    .map((r) => ({ code: r.code, name: r.name, score: r.igiScore }));

  // ---- Trends: real monthly request volume + real (sparse, growing) health history ----
  const isLive = dataRequests.source === "sheets" && dataQuality.source === "sheets";
  if (isLive && healthScore !== null) {
    const thisMonthVolume = requestVolumeByMonth(dataRequests.requests).get(
      new Date().toISOString().slice(0, 7)
    );
    recordMonthlyHealth(healthScore, thisMonthVolume ?? 0);
  }

  const volumeByMonth = requestVolumeByMonth(dataRequests.requests);
  const history = getMonthlyHealthHistory();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const months = new Set(history.map((h) => h.month));
  months.add(currentMonth);
  const trends: TrendPoint[] = Array.from(months)
    .sort()
    .map((month) => {
      const rec = history.find((h) => h.month === month);
      return {
        month,
        score: month === currentMonth ? healthScore : rec?.score ?? null,
        requestVolume: volumeByMonth.get(month) ?? 0,
      };
    });

  return {
    health: {
      score: healthScore,
      previousScore: previousMonthScore,
      change: healthChange,
      status,
      domainsIncluded,
      domainsTotal: 5,
    },
    domains,
    attentionItems,
    topIssues: topIssues.slice(0, 4),
    trends,
    kanwilRanking,
    source: isLive ? "sheets" : dataRequests.source === dataQuality.source ? "sample" : "mixed",
    syncedAt: new Date().toISOString(),
  };
}
