"use client";

import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendPoint } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { formatMonthLabel } from "@/lib/i18n";

export default function HealthTrendCombinedChart({ trends }: { trends: TrendPoint[] }) {
  const { t, language } = useLanguage();
  const data = trends.map((tr) => ({ ...tr, label: formatMonthLabel(tr.month, language) }));

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4 flex flex-col h-full">
      <p className="text-[13px] font-medium text-ink-700 mb-1">{t.dashboard.healthTrendOverall}</p>
      <div className="flex items-center gap-3 text-[10.5px] text-ink-500 mb-3">
        <span className="flex items-center gap-1">
          <span className="w-2 h-0.5 bg-teal-700 inline-block" />
          {t.dashboard.governanceHealth}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm bg-[#B8D4D6] inline-block" />
          {t.dashboard.requestVolume}
        </span>
      </div>
      <div className="flex-1 min-h-[170px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6B7480" }} axisLine={false} tickLine={false} />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: "#6B7480" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 10, fill: "#6B7480" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
              cursor={{ fill: "#F6F7F6" }}
            />
            <Bar
              yAxisId="right"
              dataKey="requestVolume"
              name={t.dashboard.requestVolume}
              fill="#B8D4D6"
              radius={[3, 3, 0, 0]}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="score"
              name={t.dashboard.governanceHealth}
              stroke="#1F6F78"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
