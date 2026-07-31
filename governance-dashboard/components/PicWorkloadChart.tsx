"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { DataRequest } from "@/lib/types";

const MAX_BARS = 8;

export default function PicWorkloadChart({ requests }: { requests: DataRequest[] }) {
  const data = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of requests) {
      if (r.status === "done") continue;
      for (const pic of r.picTeknis) {
        counts.set(pic, (counts.get(pic) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_BARS)
      .map(([pic, count]) => ({ pic, count }));
  }, [requests]);

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <p className="text-[13px] font-medium text-ink-700 mb-3">Open workload by PIC</p>
      {data.length === 0 ? (
        <p className="text-[12.5px] text-ink-500 py-14 text-center">No open requests assigned.</p>
      ) : (
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
            <XAxis type="number" tick={{ fontSize: 11, fill: "#6B7480" }} axisLine={false} tickLine={false} allowDecimals={false} />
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
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} fill="#1F6F78" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
