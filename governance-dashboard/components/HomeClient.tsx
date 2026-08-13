"use client";

import { useMemo, useState } from "react";
import { FileText, Hourglass, Clock, CheckCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { DataRequestsResponse, DataQualityResponse } from "@/lib/types";
import { buildIgiExecutiveSummary } from "@/lib/igi-summary";
import {
  computeDelta,
  computeSlaAlerts,
  findLargestRegionRegression,
  buildDailyBrief,
  buildRecentActivities,
  requestsMetricsFrom,
} from "@/lib/home-insights";
import { isOverdue } from "@/lib/sla";
import { RequestsMetrics, QualityMetrics } from "@/lib/history-snapshot";
import { CURRENT_USER } from "@/lib/current-user";
import HomeGreeting from "./HomeGreeting";
import HomeStatCard from "./HomeStatCard";
import HomeNeedsAttention from "./HomeNeedsAttention";
import HomeIgiOverview from "./HomeIgiOverview";
import HomeTopBottom from "./HomeTopBottom";
import HomeMetricHighlights from "./HomeMetricHighlights";
import HomeQuickActions from "./HomeQuickActions";
import HomeDailyBrief from "./HomeDailyBrief";
import HomeRecentActivities from "./HomeRecentActivities";

export default function HomeClient({
  initialRequests,
  initialQuality,
  yesterday,
}: {
  initialRequests: DataRequestsResponse;
  initialQuality: DataQualityResponse;
  yesterday: { requests?: RequestsMetrics; quality?: QualityMetrics } | null;
}) {
  const [requestsData, setRequestsData] = useState(initialRequests);
  const [qualityData, setQualityData] = useState(initialQuality);
  const [refreshing, setRefreshing] = useState(false);

  const overdueCount = useMemo(() => requestsData.requests.filter(isOverdue).length, [requestsData.requests]);
  const kpis = useMemo(
    () => requestsMetricsFrom(requestsData.requests, overdueCount),
    [requestsData.requests, overdueCount]
  );

  const kpiDeltas = useMemo(
    () => ({
      total: computeDelta(kpis.total, yesterday?.requests?.total),
      inProgress: computeDelta(kpis.inProgress, yesterday?.requests?.inProgress),
      onHold: computeDelta(kpis.onHold, yesterday?.requests?.onHold),
      disposed: computeDelta(kpis.disposed, yesterday?.requests?.disposed),
      done: computeDelta(kpis.done, yesterday?.requests?.done),
      overdue: computeDelta(kpis.overdue, yesterday?.requests?.overdue),
    }),
    [kpis, yesterday]
  );

  const slaAlerts = useMemo(() => computeSlaAlerts(requestsData.requests), [requestsData.requests]);

  const igiSummary = useMemo(() => buildIgiExecutiveSummary(qualityData.igi), [qualityData.igi]);

  const avgIgiDelta = useMemo(
    () => (igiSummary ? computeDelta(igiSummary.avgIgi, yesterday?.quality?.avgIgi) : null),
    [igiSummary, yesterday]
  );

  const regression = useMemo(
    () => findLargestRegionRegression(qualityData.igi, yesterday?.quality?.regions),
    [qualityData.igi, yesterday]
  );

  const dailyBrief = useMemo(() => {
    if (!igiSummary) return null;
    return buildDailyBrief({
      avgIgi: igiSummary.avgIgi,
      avgIgiDelta,
      best: igiSummary.best,
      worst: igiSummary.worst,
      weakestLabel: igiSummary.weakest.label,
    });
  }, [igiSummary, avgIgiDelta]);

  const activities = useMemo(() => buildRecentActivities(requestsData.requests, 5), [requestsData.requests]);

  async function refresh() {
    setRefreshing(true);
    try {
      const [reqRes, qualRes] = await Promise.all([
        fetch("/api/data-requests", { cache: "no-store" }),
        fetch("/api/data-quality", { cache: "no-store" }),
      ]);
      const [reqJson, qualJson] = await Promise.all([reqRes.json(), qualRes.json()]);
      setRequestsData(reqJson);
      setQualityData(qualJson);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div>
      <HomeGreeting firstName={CURRENT_USER.firstName} />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        <HomeStatCard
          icon={FileText}
          iconBg="#E3F0EF"
          iconColor="#175860"
          label="Total Requests"
          value={kpis.total}
          delta={kpiDeltas.total}
          goodDirection="up"
        />
        <HomeStatCard
          icon={Hourglass}
          iconBg="#F6ECD9"
          iconColor="#96692A"
          label="In Progress"
          value={kpis.inProgress}
          delta={kpiDeltas.inProgress}
          goodDirection="down"
        />
        <HomeStatCard
          icon={Clock}
          iconBg="#F5E2DF"
          iconColor="#943530"
          label="On Hold"
          value={kpis.onHold}
          delta={kpiDeltas.onHold}
          goodDirection="down"
        />
        <HomeStatCard
          icon={CheckCircle}
          iconBg="#E3F0EF"
          iconColor="#1F6F78"
          label="Disposed"
          value={kpis.disposed}
          delta={kpiDeltas.disposed}
          goodDirection="up"
        />
        <HomeStatCard
          icon={CheckCircle2}
          iconBg="#E4EEE7"
          iconColor="#3F6B4C"
          label="Done"
          value={kpis.done}
          delta={kpiDeltas.done}
          goodDirection="up"
        />
        <HomeStatCard
          icon={AlertCircle}
          iconBg="#F5E2DF"
          iconColor="#943530"
          label="Overdue"
          value={kpis.overdue}
          delta={kpiDeltas.overdue}
          goodDirection="down"
        />
      </div>

      <HomeNeedsAttention
        inProgressCount={kpis.inProgress}
        nearingSlaCount={slaAlerts.nearingCount}
        regression={regression}
      />

      {igiSummary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
          <HomeIgiOverview avgIgi={igiSummary.avgIgi} delta={avgIgiDelta} />
          <HomeTopBottom best={igiSummary.best} worst={igiSummary.worst} />
          <HomeMetricHighlights strongest={igiSummary.strongest} weakest={igiSummary.weakest} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-3 mb-5">
        <HomeQuickActions />
        {dailyBrief && <HomeDailyBrief firstName={CURRENT_USER.firstName} paragraphs={dailyBrief} />}
      </div>

      <HomeRecentActivities items={activities} />

      <div className="flex justify-end mt-3">
        <button
          onClick={refresh}
          disabled={refreshing}
          className="text-[12px] text-ink-500 hover:text-ink-900 disabled:opacity-50"
        >
          {refreshing ? "Refreshing…" : "Refresh data"}
        </button>
      </div>
    </div>
  );
}
