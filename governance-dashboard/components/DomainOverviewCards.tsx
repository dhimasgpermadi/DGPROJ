"use client";

import Link from "next/link";
import { ClipboardList, BarChart3, ShieldCheck, FileCheck2, Database, LucideIcon } from "lucide-react";
import { DomainKey, DomainMetric, StatKey } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

const DOMAIN_ICON: Record<DomainKey, LucideIcon> = {
  dataRequests: ClipboardList,
  dataQuality: BarChart3,
  privacy: ShieldCheck,
  compliance: FileCheck2,
  catalog: Database,
};

const DOMAIN_UNIT: Record<DomainKey, string> = {
  dataRequests: "",
  dataQuality: "",
  privacy: "%",
  compliance: "%",
  catalog: "%",
};

function statLabel(t: Dictionary, key: StatKey): string {
  const map: Record<StatKey, string> = {
    completed: t.dashboard.statCompleted,
    overdue: t.dashboard.statOverdue,
    sla: t.dashboard.statSla,
    avgIgi: t.dashboard.statAvgIgiScore,
    belowThreshold: t.dashboard.statBelowThreshold,
    kanwilAssessed: t.dashboard.statKanwilAssessed,
  };
  return map[key];
}

function DomainCard({ domain, label }: { domain: DomainMetric; label: string }) {
  const { t } = useLanguage();
  const Icon = DOMAIN_ICON[domain.key];
  const unavailable = !domain.available || domain.score === null;

  const inner = (
    <>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-md bg-surface-0 flex items-center justify-center text-ink-500">
          <Icon size={14} strokeWidth={1.75} />
        </div>
        <span className="text-[12.5px] font-medium text-ink-900">{label}</span>
      </div>

      {unavailable ? (
        <p className="text-[13px] text-ink-500 italic py-2">{t.common.comingSoon}</p>
      ) : (
        <>
          <p className="font-display text-[24px] font-medium text-ink-900 tabular leading-tight">
            {domain.score?.toFixed(1)}
            {DOMAIN_UNIT[domain.key]}
          </p>
          <p
            className={`text-[11.5px] mt-0.5 mb-3 ${
              domain.change === null
                ? "text-ink-500"
                : domain.change > 0
                ? "text-[#3F6B4C]"
                : domain.change < 0
                ? "text-brick-600"
                : "text-ink-500"
            }`}
          >
            {domain.change === null
              ? t.common.noComparisonYet
              : `${domain.change > 0 ? "↑" : domain.change < 0 ? "↓" : "→"} ${Math.abs(domain.change).toFixed(1)} ${t.common.vsYesterday}`}
          </p>
          <div className="flex flex-col gap-1 pt-2 border-t border-line">
            {domain.stats.map((s) => (
              <div key={s.key} className="flex items-center justify-between text-[11.5px]">
                <span className="text-ink-500">{statLabel(t, s.key)}</span>
                <span className="text-ink-900 font-medium tabular">{s.value}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );

  if (unavailable) {
    return <div className="bg-surface-1 border border-line rounded-lg p-4 opacity-70">{inner}</div>;
  }

  return (
    <Link
      href={domain.href}
      className="bg-surface-1 border border-line rounded-lg p-4 hover:border-teal-500 hover:shadow-sm transition-colors block"
    >
      {inner}
    </Link>
  );
}

export default function DomainOverviewCards({ domains }: { domains: Record<DomainKey, DomainMetric> }) {
  const { t } = useLanguage();
  const order: DomainKey[] = ["dataRequests", "dataQuality", "privacy", "compliance", "catalog"];
  const domainLabel: Record<DomainKey, string> = {
    dataRequests: t.dashboard.domainDataRequests,
    dataQuality: t.dashboard.domainDataQuality,
    privacy: t.dashboard.domainDataPrivacy,
    compliance: t.dashboard.domainPolicyCompliance,
    catalog: t.dashboard.domainDataCatalog,
  };
  return (
    <div className="mb-5">
      <p className="text-[15px] font-semibold text-ink-900 mb-3">{t.dashboard.domainOverview}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {order.map((key) => (
          <DomainCard key={key} domain={domains[key]} label={domainLabel[key]} />
        ))}
      </div>
    </div>
  );
}
