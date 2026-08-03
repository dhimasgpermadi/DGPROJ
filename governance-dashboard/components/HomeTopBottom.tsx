import Link from "next/link";
import { Star, TrendingDown } from "lucide-react";
import { KanwilRef } from "@/lib/igi-summary";

export default function HomeTopBottom({ best, worst }: { best: KanwilRef; worst: KanwilRef }) {
  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col">
      <p className="text-[13px] font-medium text-ink-700 mb-3">Top &amp; Bottom Kanwil (IGI Score)</p>

      <div className="flex items-start gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-full bg-[#E4EEE7] text-[#3F6B4C] flex items-center justify-center shrink-0">
          <Star size={15} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] uppercase tracking-wide text-[#3F6B4C] font-medium">Best Performing</p>
          <p className="text-[13px] font-medium text-ink-900 truncate">
            {best.name} ({best.code})
          </p>
          <p className="text-[11.5px] text-ink-500">Consistently strong across metrics</p>
        </div>
        <span className="font-display text-[18px] font-medium text-[#3F6B4C] tabular shrink-0">
          {best.igiScore.toFixed(2)}
        </span>
      </div>

      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-full bg-brick-100 text-brick-600 flex items-center justify-center shrink-0">
          <TrendingDown size={15} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] uppercase tracking-wide text-brick-600 font-medium">Needs Improvement</p>
          <p className="text-[13px] font-medium text-ink-900 truncate">
            {worst.name} ({worst.code})
          </p>
          <p className="text-[11.5px] text-ink-500">Largest improvement opportunity</p>
        </div>
        <span className="font-display text-[18px] font-medium text-brick-600 tabular shrink-0">
          {worst.igiScore.toFixed(2)}
        </span>
      </div>

      <Link href="/data-quality" className="text-[12px] text-teal-700 hover:underline mt-3">
        View Full Ranking →
      </Link>
    </div>
  );
}
