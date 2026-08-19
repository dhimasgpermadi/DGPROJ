"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from "recharts";
import { DataRequest } from "@/lib/types";
import { isOverdue } from "@/lib/sla";
import { useLanguage } from "@/lib/language-context";

const MAX_BARS = 8;

interface PicWorkload {
  pic: string;
  inProgress: number;
  onHold: number;
  overdue: number;
  total: number;
}

interface TotalLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  index?: number;
}

function TotalLabel({ x, y, width, height, index = 0, data }: TotalLabelProps & { data: PicWorkload[] }) {
  const d = data[index];
  if (!d) return null;
  const nx = Number(x ?? 0);
  const ny = Number(y ?? 0);
  const nw = Number(width ?? 0);
  const nh = Number(height ?? 0);
  return (
    <text x={nx + nw + 8} y={ny + nh / 2} dy={4} fontSize={11} fill="#3A4450">
      {d.total}
      {d.overdue > 0 ? (
        <tspan fill="#943530" fontWeight={600}>
          {"  ⚠ " + d.overdue}
        </tspan>
      ) : null}
    </text>
  );
}

export default function PicWorkloadChart({ requests }: { requests: DataRequest[] }) {
  const { t } = useLanguage();
  const d = t.dataRequestsPage;

  const data = useMemo<PicWorkload[]>(() => {
    const map = new Map<string, PicWorkload>();
    for (const r of requests) {
      if (r.status !== "in_progress" && r.status !== "on_hold") continue;
      for (const pic of r.picTeknis) {
        const entry = map.get(pic) ?? { pic, inProgress: 0, onHold: 0, overdue: 0, total: 0 };
        if (r.status === "in_progress") entry.inProgress++;
        else entry.onHold++;
        if (isOverdue(r)) entry.overdue++;
        entry.total++;
        map.set(pic, entry);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, MAX_BARS);
  }, [requests]);

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-x-3 gap-y-1">
        <p className="text-[13px] font-medium text-ink-700">{d.chartOpenWorkload}</p>
        <div className="flex items-center gap-3 text-[10.5px] text-ink-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-sm bg-amber-500 inline-block" />
            {d.legendInProgress}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-sm bg-brick-500 inline-block" />
            {d.legendOnHold}
          </span>
          <span className="flex items-center gap-1 text-brick-600">⚠ {d.legendOverdue}</span>
        </div>
      </div>
      {data.length === 0 ? (
        <p className="text-[12.5px] text-ink-500 py-14 text-center">{d.noOpenRequests}</p>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(170, data.length * 32 + 10)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 48, left: 0, bottom: 0 }}>
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: "#6B7480" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="pic"
              tick={{ fontSize: 11, fill: "#6B7480" }}
              axisLine={false}
              tickLine={false}
              width={88}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E1E4E1" }}
              cursor={{ fill: "#F6F7F6" }}
              formatter={(value: number, name) =>
                [value, name === "inProgress" ? d.legendInProgress : d.legendOnHold] as [number, string]
              }
              labelFormatter={(label: unknown, payload: unknown) => {
                const first = Array.isArray(payload) ? (payload[0] as { payload?: PicWorkload }) : undefined;
                const item = first?.payload;
                return item
                  ? `${label} — ${item.total} ${d.tooltipOpen}${item.overdue ? `, ${item.overdue} ${d.tooltipOverdue}` : ""}`
                  : String(label);
              }}
            />
            <Bar dataKey="inProgress" stackId="workload" fill="#B8863C" radius={[4, 0, 0, 4]} />
            <Bar dataKey="onHold" stackId="workload" fill="#B4433A" radius={[0, 4, 4, 0]}>
              <LabelList content={(props) => <TotalLabel {...props} data={data} />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
