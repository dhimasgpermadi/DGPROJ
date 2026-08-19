"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TopIssue } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

const SEVERITY_CLASS: Record<TopIssue["severity"], string> = {
  High: "bg-brick-100 text-brick-600",
  Medium: "bg-amber-100 text-amber-600",
  Low: "bg-surface-0 text-ink-500",
};

function issueText(t: Dictionary, issue: TopIssue): { title: string; detail: string } {
  if (issue.kind === "metric") {
    return { title: issue.metricLabel, detail: t.dashboard.issueMetricDetail(issue.avg.toFixed(2)) };
  }
  return { title: t.dashboard.issueOverdueTitle, detail: t.dashboard.issueOverdueDetail(issue.count) };
}

export default function TopIssuesCard({ issues }: { issues: TopIssue[] }) {
  const { t } = useLanguage();

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col h-full">
      <p className="text-[13px] font-medium text-ink-700 mb-3">{t.dashboard.topGovernanceIssues}</p>

      {issues.length === 0 ? (
        <p className="text-[12.5px] text-ink-500 py-6 text-center flex-1">{t.dashboard.noSignificantIssues}</p>
      ) : (
        <div className="flex flex-col divide-y divide-line flex-1">
          {issues.map((issue, i) => {
            const { title, detail } = issueText(t, issue);
            return (
              <div key={issue.id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                <span className="text-[12px] text-ink-500 tabular w-4 shrink-0">{i + 1}.</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-ink-900">{title}</p>
                  <p className="text-[11px] text-ink-500 mt-0.5">{detail}</p>
                </div>
                <span
                  className={`text-[10.5px] font-medium rounded px-1.5 py-0.5 shrink-0 ${SEVERITY_CLASS[issue.severity]}`}
                >
                  {issue.severity}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Link
        href="/data-quality"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-teal-700 hover:underline mt-3"
      >
        {t.dashboard.lihatSemuaIssue}
        <ArrowRight size={12} strokeWidth={1.75} />
      </Link>
    </div>
  );
}
