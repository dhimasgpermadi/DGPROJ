import Link from "next/link";
import { AlertTriangle, Clock, TrendingDown, LucideIcon } from "lucide-react";
import { RegionRegression } from "@/lib/home-insights";

interface Item {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  sub: string;
}

export default function HomeNeedsAttention({
  inProgressCount,
  nearingSlaCount,
  regression,
}: {
  inProgressCount: number;
  nearingSlaCount: number;
  regression: RegionRegression | null;
}) {
  const items: Item[] = [];

  if (inProgressCount > 0) {
    items.push({
      icon: AlertTriangle,
      iconBg: "#F5E2DF",
      iconColor: "#943530",
      title: `${inProgressCount} request${inProgressCount === 1 ? "" : "s"} still in progress`,
      sub: "Needs follow-up",
    });
  }
  if (nearingSlaCount > 0) {
    items.push({
      icon: Clock,
      iconBg: "#F6ECD9",
      iconColor: "#96692A",
      title: `${nearingSlaCount} request${nearingSlaCount === 1 ? "" : "s"} nearing SLA`,
      sub: "Due within 2 days",
    });
  }
  if (regression) {
    items.push({
      icon: TrendingDown,
      iconBg: "#F6ECD9",
      iconColor: "#96692A",
      title: `${regression.metricLabel} decreased in ${regression.regionName} (${regression.regionCode})`,
      sub: "Check data quality",
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="border border-line rounded-lg bg-brick-100/40 p-4 mb-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} strokeWidth={1.75} className="text-brick-600" />
          <span className="text-[13px] font-medium text-ink-900">Needs Attention</span>
          <span className="text-[11px] bg-brick-100 text-brick-600 rounded px-1.5 py-0.5">
            {items.length} item{items.length === 1 ? "" : "s"}
          </span>
        </div>
        <Link href="/data-quality" className="text-[12px] text-teal-700 hover:underline">
          See all alerts →
        </Link>
      </div>
      <div
        className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${
          items.length >= 3 ? "lg:grid-cols-3" : items.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-1"
        }`}
      >
        {items.map((it, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <div
              className="w-7 h-7 rounded flex items-center justify-center shrink-0"
              style={{ backgroundColor: it.iconBg, color: it.iconColor }}
            >
              <it.icon size={14} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-ink-900">{it.title}</p>
              <p className="text-[11.5px] text-ink-500">{it.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
