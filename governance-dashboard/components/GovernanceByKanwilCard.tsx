"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KanwilHealthRow } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";

export default function GovernanceByKanwilCard({ rows }: { rows: KanwilHealthRow[] }) {
  const { t } = useLanguage();
  const max = rows.length > 0 ? Math.max(...rows.map((r) => r.score)) : 1;

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col h-full">
      <p className="text-[13px] font-medium text-ink-700 mb-1">{t.dashboard.governanceHealthByKanwil}</p>
      <p className="text-[10.5px] text-ink-500 mb-3">{t.dashboard.basedOnDataQuality}</p>

      {rows.length === 0 ? (
        <p className="text-[12.5px] text-ink-500 py-6 text-center">{t.dashboard.noDataAvailable}</p>
      ) : (
        <div className="flex flex-col gap-2.5 flex-1">
          {rows.map((r) => (
            <div key={r.code}>
              <div className="flex items-center justify-between text-[12px] mb-1">
                <span className="text-ink-700">
                  {r.code} {r.name}
                </span>
                <span className="font-medium text-ink-900 tabular">{r.score.toFixed(1)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-0 overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-600"
                  style={{ width: `${(r.score / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Link
        href="/data-quality"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-teal-700 hover:underline mt-3"
      >
        {t.dashboard.lihatSelengkapnya}
        <ArrowRight size={12} strokeWidth={1.75} />
      </Link>
    </div>
  );
}
