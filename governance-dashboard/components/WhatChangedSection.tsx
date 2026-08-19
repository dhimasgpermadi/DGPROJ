"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, ClipboardList, FileCheck2 } from "lucide-react";
import { GovernanceDashboard } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";

function fmt(n: number): string {
  return n.toFixed(1);
}

export default function WhatChangedSection({ dashboard }: { dashboard: GovernanceDashboard }) {
  const { health, domains } = dashboard;
  const { t } = useLanguage();
  const dq = domains.dataQuality;
  const dr = domains.dataRequests;

  const narrative =
    health.change !== null
      ? health.change >= 0
        ? t.dashboard.improvedBy(fmt(Math.abs(health.change)))
        : t.dashboard.declinedBy(fmt(Math.abs(health.change)))
      : t.dashboard.firstMonthNarrative;

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-5 mb-5">
      <p className="text-[15px] font-semibold text-ink-900 mb-1.5">{t.dashboard.whatChanged}</p>
      <p className="text-[13px] text-ink-700 leading-relaxed mb-4">{narrative}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="border border-line rounded-lg p-3.5">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={14} strokeWidth={1.75} className="text-teal-700" />
            <span className="text-[12.5px] font-medium text-ink-900">{t.dashboard.domainDataQuality}</span>
          </div>
          {dq.available && dq.score !== null ? (
            <>
              <p
                className={`text-[13px] font-medium mb-1 ${
                  dq.change !== null && dq.change < 0 ? "text-brick-600" : "text-[#3F6B4C]"
                }`}
              >
                {dq.change === null
                  ? t.common.noComparisonYet
                  : `${dq.change >= 0 ? "↑" : "↓"} ${fmt(Math.abs(dq.change))} ${t.dashboard.ptsVsYesterday}`}
              </p>
              <p className="text-[12px] text-ink-500 leading-relaxed">
                {t.dashboard.dqScoreLine(fmt(dq.score), dq.previousScore !== null ? fmt(dq.previousScore) : null)}
              </p>
            </>
          ) : (
            <p className="text-[12px] text-ink-500 italic">{t.common.comingSoon}</p>
          )}
        </div>

        <div className="border border-line rounded-lg p-3.5">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList size={14} strokeWidth={1.75} className="text-teal-700" />
            <span className="text-[12.5px] font-medium text-ink-900">{t.dashboard.domainDataRequests}</span>
          </div>
          {dr.available && dr.score !== null ? (
            <>
              <p
                className={`text-[13px] font-medium mb-1 ${
                  dr.change !== null && dr.change < 0 ? "text-brick-600" : "text-[#3F6B4C]"
                }`}
              >
                {dr.change === null
                  ? t.common.noComparisonYet
                  : `${dr.change >= 0 ? "↑" : "↓"} ${fmt(Math.abs(dr.change))} ${t.dashboard.ptsVsYesterday}`}
              </p>
              <p className="text-[12px] text-ink-500 leading-relaxed">
                {t.dashboard.slaScoreLine(fmt(dr.score))}
              </p>
            </>
          ) : (
            <p className="text-[12px] text-ink-500 italic">{t.common.comingSoon}</p>
          )}
        </div>

        <div className="border border-line rounded-lg p-3.5 opacity-70">
          <div className="flex items-center gap-2 mb-2">
            <FileCheck2 size={14} strokeWidth={1.75} className="text-ink-500" />
            <span className="text-[12.5px] font-medium text-ink-900">{t.dashboard.domainPolicyCompliance}</span>
          </div>
          <p className="text-[12px] text-ink-500 italic">{t.dashboard.notYetConnected}</p>
        </div>
      </div>

      <Link
        href="/data-quality"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-teal-700 hover:underline"
      >
        {t.dashboard.lihatAnalisisLengkap}
        <ArrowRight size={13} strokeWidth={1.75} />
      </Link>
    </div>
  );
}
