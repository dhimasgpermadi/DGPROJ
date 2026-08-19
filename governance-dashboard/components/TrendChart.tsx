"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { DataRequest } from "@/lib/types";
import { useLanguage } from "@/lib/language-context";

export default function TrendChart({ requests }: { requests: DataRequest[] }) {
  const { t } = useLanguage();
  const data = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of requests) {
      if (!r.requestDate) continue;
      const month = r.requestDate.slice(0, 7); // YYYY-MM
      counts.set(month, (counts.get(month) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({
        month: month.slice(5) + "/" + month.slice(2, 4),
        count,
      }));
  }, [requests]);

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <p className="text-[13px] font-medium text-ink-700 mb-3">{t.dataRequestsPage.chartRequestsOverTime}</p>
      <ResponsiveContainer width="100%" height={170}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E1E4E1" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
            labelStyle={{ color: "#12181F" }}
          />
          <Line type="monotone" dataKey="count" stroke="#1F6F78" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
