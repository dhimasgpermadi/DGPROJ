"use client";

import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { Delta } from "@/lib/home-insights";

export default function HomeIgiOverview({ avgIgi, delta }: { avgIgi: number; delta: Delta | null }) {
  const points = delta
    ? [
        { label: "Yesterday", value: avgIgi - delta.value },
        { label: "Today", value: avgIgi },
      ]
    : [{ label: "Today", value: avgIgi }];

  let deltaNode = <span className="text-[12px] text-ink-500">First day of tracking</span>;
  if (delta) {
    const cls =
      delta.direction === "up" ? "text-[#3F6B4C]" : delta.direction === "down" ? "text-brick-600" : "text-ink-500";
    const arrow = delta.direction === "up" ? "↑" : delta.direction === "down" ? "↓" : "—";
    deltaNode = (
      <span className={`text-[12px] font-medium ${cls}`}>
        {arrow} {Math.abs(delta.value).toFixed(2)} vs yesterday
      </span>
    );
  }

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col">
      <p className="text-[13px] font-medium text-ink-700 mb-1">IGI Overview</p>
      <p className="text-[11.5px] text-ink-500 mb-3">Average IGI Score (All Kanwil)</p>
      <div className="flex items-center gap-2 mb-2">
        <span className="font-display text-[26px] font-medium text-teal-700 tabular">{avgIgi.toFixed(2)}</span>
        {deltaNode}
      </div>
      <div style={{ height: 80 }}>
        <ResponsiveContainer width="100%" height={80}>
          <LineChart data={points} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6B7480" }} axisLine={false} tickLine={false} />
            <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
            <Line type="monotone" dataKey="value" stroke="#2C8790" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Link href="/data-quality" className="text-[12px] text-teal-700 hover:underline mt-2">
        View Data Quality Dashboard →
      </Link>
    </div>
  );
}
