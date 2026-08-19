"use client";

import { useState } from "react";
import { RefreshCw, Calendar } from "lucide-react";
import { GovernanceDashboard } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { formatFullMonthYear } from "@/lib/i18n";
import GovernanceHealthHero from "./GovernanceHealthHero";
import WhatChangedSection from "./WhatChangedSection";
import DashboardNeedsAttention from "./DashboardNeedsAttention";
import DomainOverviewCards from "./DomainOverviewCards";
import GovernanceByKanwilCard from "./GovernanceByKanwilCard";
import HealthTrendCombinedChart from "./HealthTrendCombinedChart";
import TopIssuesCard from "./TopIssuesCard";

function timeAgo(iso: string, language: "en" | "id"): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  const justNow = language === "id" ? "baru saja" : "just now";
  const minAgo = language === "id" ? "menit lalu" : "min ago";
  const hAgo = language === "id" ? "jam lalu" : "h ago";
  if (mins < 1) return justNow;
  if (mins < 60) return `${mins} ${minAgo}`;
  const hrs = Math.round(mins / 60);
  return `${hrs}${language === "id" ? " " : ""}${hAgo}`;
}

export default function GovernanceDashboardClient({ initial }: { initial: GovernanceDashboard }) {
  const [dashboard, setDashboard] = useState(initial);
  const [refreshing, setRefreshing] = useState(false);
  const { t, language } = useLanguage();
  const now = new Date();

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/governance-dashboard", { cache: "no-store" });
      const json: GovernanceDashboard = await res.json();
      setDashboard(json);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div>
      <div className="flex items-center flex-wrap gap-3 justify-between mb-5">
        <div>
          <h1 className="font-display text-[19px] font-medium">{t.dashboard.title}</h1>
          <p className="text-[12.5px] text-ink-500 mt-0.5">
            {t.dashboard.subtitle}
            {" · "}
            {dashboard.source === "sheets" ? t.dashboard.liveFromSheets : t.dashboard.sampleData}
            {" · "}
            {t.dashboard.synced} {timeAgo(dashboard.syncedAt, language)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex items-center gap-1.5 text-[12.5px] text-ink-700 border border-line rounded px-3 py-1.5">
            <Calendar size={13} strokeWidth={1.75} />
            {formatFullMonthYear(now, language)}
          </span>
          <button
            onClick={refresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 text-[12.5px] border border-line rounded px-3 py-1.5 hover:bg-surface-1 disabled:opacity-50"
          >
            <RefreshCw size={13} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
            {t.common.refresh}
          </button>
        </div>
      </div>

      <GovernanceHealthHero dashboard={dashboard} />
      <WhatChangedSection dashboard={dashboard} />
      <DashboardNeedsAttention items={dashboard.attentionItems} />
      <DomainOverviewCards domains={dashboard.domains} />

      <div>
        <p className="text-[15px] font-semibold text-ink-900 mb-3">{t.dashboard.governanceTrends}</p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <GovernanceByKanwilCard rows={dashboard.kanwilRanking} />
          <HealthTrendCombinedChart trends={dashboard.trends} />
          <TopIssuesCard issues={dashboard.topIssues} />
        </div>
      </div>
    </div>
  );
}
