"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import { DataRequest } from "@/lib/types";
import { categoryColor } from "@/lib/category-colors";
import { useLanguage } from "@/lib/language-context";

export default function CategoryChart({ requests }: { requests: DataRequest[] }) {
  const { t } = useLanguage();
  const data = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of requests) {
      const key = r.category ?? t.common.unspecified;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => ({ category, count }));
  }, [requests, t.common.unspecified]);

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <p className="text-[13px] font-medium text-ink-700 mb-3">{t.dataRequestsPage.chartByCategory}</p>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={data} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
          <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
            cursor={{ fill: "#F6F7F6" }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.category} fill={categoryColor(d.category)} />
            ))}
            <LabelList dataKey="count" position="top" style={{ fontSize: 11, fill: "#3A4450" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
