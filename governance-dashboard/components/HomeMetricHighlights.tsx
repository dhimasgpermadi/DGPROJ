import Link from "next/link";
import { TrendingUp, TrendingDown, Target } from "lucide-react";
import { MetricStat } from "@/lib/igi-summary";

export default function HomeMetricHighlights({
  strongest,
  weakest,
}: {
  strongest: MetricStat;
  weakest: MetricStat;
}) {
  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col">
      <p className="text-[13px] font-medium text-ink-700 mb-3">Metric Highlights</p>

      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-full bg-[#E4EEE7] text-[#3F6B4C] flex items-center justify-center shrink-0">
          <TrendingUp size={15} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] uppercase tracking-wide text-[#3F6B4C] font-medium">Strongest Metric</p>
          <p className="text-[13px] font-medium text-ink-900 truncate">{strongest.label}</p>
        </div>
        <span className="font-display text-[16px] font-medium text-[#3F6B4C] tabular shrink-0">
          {strongest.avg.toFixed(2)}
        </span>
      </div>

      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <TrendingDown size={15} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] uppercase tracking-wide text-amber-600 font-medium">Weakest Metric</p>
          <p className="text-[13px] font-medium text-ink-900 truncate">{weakest.label}</p>
        </div>
        <span className="font-display text-[16px] font-medium text-amber-600 tabular shrink-0">
          {weakest.avg.toFixed(2)}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#EDE7F3] text-[#5B4B8C] flex items-center justify-center shrink-0">
          <Target size={15} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] uppercase tracking-wide text-[#5B4B8C] font-medium">Priority Improvement</p>
          <p className="text-[13px] font-medium text-ink-900 truncate">{weakest.label}</p>
          <p className="text-[11px] text-ink-500">Focus area across all Kanwil</p>
        </div>
      </div>

      <Link href="/data-quality" className="text-[12px] text-teal-700 hover:underline mt-3">
        View Data Quality Dashboard →
      </Link>
    </div>
  );
}
