"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import { DataRequest } from "@/lib/types";
import { clusterRequestTopics } from "@/lib/subject-topics";
import { useLanguage } from "@/lib/language-context";

const TOP_N = 10;
const BAR_COLOR = "#2C8790"; // teal-500

export default function RequestTopicsChart({ requests }: { requests: DataRequest[] }) {
  const { t } = useLanguage();
  const d = t.dataRequestsPage;
  const data = useMemo(() => clusterRequestTopics(requests).slice(0, TOP_N), [requests]);

  if (data.length === 0) return null;

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col h-full">
      <div className="flex items-baseline justify-between mb-3">
        <p className="text-[13px] font-medium text-ink-700">{d.chartTopicsTitle}</p>
        <p className="text-[11.5px] text-ink-500">
          {d.topN} {data.length} · {d.notMutuallyExclusive}
        </p>
      </div>
      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            barCategoryGap="20%"
            margin={{ top: 0, right: 28, left: 8, bottom: 0 }}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="label"
              width={148}
              tick={{ fontSize: 11, fill: "#3A4450" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
              cursor={{ fill: "#F6F7F6" }}
              formatter={(value: number, _name, entry) => [
                `${value} ${d.requestsWord} (${entry.payload.pct}%)`,
                d.countWord,
              ]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={20}>
              {data.map((item) => (
                <Cell key={item.label} fill={BAR_COLOR} />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                style={{ fontSize: 11, fill: "#3A4450" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
