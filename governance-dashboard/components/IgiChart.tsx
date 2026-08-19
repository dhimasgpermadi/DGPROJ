"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import { RegionQuality } from "@/lib/types";
import { useLanguage } from "@/lib/language-context";

function scoreColor(score: number | null): string {
  if (score === null) return "#6B7480";
  if (score >= 8) return "#3F6B4C";
  if (score >= 5) return "#B8863C";
  return "#B4433A";
}

export default function IgiChart({ regions }: { regions: RegionQuality[] }) {
  const { t } = useLanguage();
  const data = [...regions]
    .sort((a, b) => (b.igiScore ?? -Infinity) - (a.igiScore ?? -Infinity))
    .map((r) => ({ name: r.name, score: r.igiScore }));

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <p className="text-[13px] font-medium text-ink-700 mb-3">{t.dataQualityPage.chartIgiByRegion}</p>
      <div className="overflow-x-auto">
      <ResponsiveContainer width="100%" minWidth={560} height={220}>
        <BarChart data={data} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: "#6B7480" }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-30}
            textAnchor="end"
            height={60}
          />
          <YAxis tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
            cursor={{ fill: "#F6F7F6" }}
          />
          <Bar dataKey="score" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={scoreColor(d.score)} />
            ))}
            <LabelList dataKey="score" position="top" style={{ fontSize: 11, fill: "#3A4450" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      </div>
    </div>
  );
}
