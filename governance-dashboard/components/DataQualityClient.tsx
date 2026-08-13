"use client";

import { useMemo, useState } from "react";
import { RefreshCw, ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { DataQualityResponse, NikValidity, RegionQuality } from "@/lib/types";
import { buildIgiExecutiveSummary } from "@/lib/igi-summary";
import KpiCard from "./KpiCard";
import IgiChart from "./IgiChart";
import ExecutiveSummary from "./ExecutiveSummary";

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

function fmtNum(n: number | null): string {
  return n === null ? "—" : n.toLocaleString("en-US");
}

function fmtScore(n: number | null): string {
  return n === null ? "—" : n.toFixed(2);
}

function fmtPct(n: number | null): string {
  return n === null ? "—" : `${(n * 100).toFixed(2)}%`;
}

function fmtDelta(n: number | null): { text: string; className: string } {
  if (n === null) return { text: "—", className: "text-ink-500" };
  const up = n > 0;
  const text = `${up ? "▲" : "▼"} ${Math.abs(n * 100).toFixed(2)}%`;
  // Rising "invalid NIK %" is bad (brick), falling is good (green).
  return { text, className: up ? "text-brick-600" : "text-[#3F6B4C]" };
}

function scoreBadgeClass(score: number | null): string {
  if (score === null) return "text-ink-500";
  if (score >= 8) return "text-[#3F6B4C]";
  if (score >= 5) return "text-amber-600";
  return "text-brick-600";
}

type SortDir = "asc" | "desc";
interface SortState<K extends string> {
  key: K;
  dir: SortDir;
}

function compareValues(a: string | number | null, b: string | number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

function SortIcon({ active, dir }: { active: boolean; dir?: SortDir }) {
  if (!active) return <ArrowUpDown size={12} strokeWidth={1.75} className="opacity-30" />;
  return dir === "asc" ? <ArrowUp size={12} strokeWidth={2} /> : <ArrowDown size={12} strokeWidth={2} />;
}

function SortableTh<K extends string>({
  label,
  sortKey,
  sort,
  onSort,
  align = "left",
  className = "",
}: {
  label: string;
  sortKey: K;
  sort: SortState<K>;
  onSort: (key: K) => void;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th className={`font-medium py-2.5 ${className}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`flex items-center gap-1 hover:text-ink-900 ${align === "right" ? "ml-auto flex-row-reverse" : ""}`}
      >
        {label}
        <SortIcon active={sort.key === sortKey} dir={sort.key === sortKey ? sort.dir : undefined} />
      </button>
    </th>
  );
}

type IgiSortKey =
  | "code"
  | "name"
  | "igiScore"
  | "duplicationScore"
  | "pkbuCompletenessScore"
  | "activeCompletenessScore"
  | "inactiveCompletenessScore"
  | "totalScore";

function igiAccessor(r: RegionQuality, key: IgiSortKey): string | number | null {
  return r[key];
}

function IgiTable({ regions }: { regions: RegionQuality[] }) {
  const [sort, setSort] = useState<SortState<IgiSortKey>>({ key: "igiScore", dir: "desc" });

  function toggleSort(key: IgiSortKey) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  }

  const sorted = useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...regions].sort((a, b) => compareValues(igiAccessor(a, sort.key), igiAccessor(b, sort.key)) * factor);
  }, [regions, sort]);

  const th = (label: string, key: IgiSortKey, className: string, align?: "right") => (
    <SortableTh label={label} sortKey={key} sort={sort} onSort={toggleSort} className={className} align={align} />
  );

  return (
    <div className="border border-line rounded-lg bg-surface-1 overflow-hidden overflow-x-auto">
      <table className="w-full text-[13px] border-collapse whitespace-nowrap">
        <thead>
          <tr className="border-b border-line text-left text-ink-500">
            {th("Kode", "code", "pl-4 pr-2")}
            {th("Region", "name", "px-2")}
            {th("Nilai IGI", "igiScore", "px-2 text-right", "right")}
            {th("Duplikasi", "duplicationScore", "px-2 text-right", "right")}
            {th("Kelengkapan PKBU", "pkbuCompletenessScore", "px-2 text-right", "right")}
            {th("Kelengkapan TK Aktif", "activeCompletenessScore", "px-2 text-right", "right")}
            {th("Kelengkapan TK Non Aktif", "inactiveCompletenessScore", "px-2 text-right", "right")}
            {th("Total nilai", "totalScore", "pl-2 pr-4 text-right", "right")}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.code} className="border-b border-line last:border-0 hover:bg-surface-0">
              <td className="py-2.5 pl-4 pr-2 tabular text-ink-500">{r.code}</td>
              <td className="py-2.5 px-2">{r.name}</td>
              <td className={`py-2.5 px-2 tabular text-right font-medium ${scoreBadgeClass(r.igiScore)}`}>
                {fmtScore(r.igiScore)}
              </td>
              <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtScore(r.duplicationScore)}</td>
              <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtScore(r.pkbuCompletenessScore)}</td>
              <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtScore(r.activeCompletenessScore)}</td>
              <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtScore(r.inactiveCompletenessScore)}</td>
              <td className="py-2.5 pl-2 pr-4 tabular text-right">{fmtScore(r.totalScore)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type NikSortKey = "code" | "name" | "totalWorkers" | "invalidPct" | "deltaVsLastMonth";

function nikAccessor(r: NikValidity, key: NikSortKey): string | number | null {
  return r[key];
}

function NikTable({ rows, total }: { rows: NikValidity[]; total: NikValidity | null }) {
  const [sort, setSort] = useState<SortState<NikSortKey>>({ key: "invalidPct", dir: "desc" });

  function toggleSort(key: NikSortKey) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  }

  const sorted = useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => compareValues(nikAccessor(a, sort.key), nikAccessor(b, sort.key)) * factor);
  }, [rows, sort]);

  const th = (label: string, key: NikSortKey, className: string, align?: "right") => (
    <SortableTh label={label} sortKey={key} sort={sort} onSort={toggleSort} className={className} align={align} />
  );

  return (
    <div className="border border-line rounded-lg bg-surface-1 overflow-hidden overflow-x-auto">
      <table className="w-full text-[13px] border-collapse whitespace-nowrap">
        <thead>
          <tr className="border-b border-line text-left text-ink-500">
            {th("Kode", "code", "pl-4 pr-2")}
            {th("Region", "name", "px-2")}
            {th("Total TK", "totalWorkers", "px-2 text-right", "right")}
            {th("NIK belum padan", "invalidPct", "px-2 text-right", "right")}
            {th("vs. bulan lalu", "deltaVsLastMonth", "pl-2 pr-4 text-right", "right")}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const d = fmtDelta(r.deltaVsLastMonth);
            return (
              <tr key={r.code} className="border-b border-line last:border-0 hover:bg-surface-0">
                <td className="py-2.5 pl-4 pr-2 tabular text-ink-500">{r.code}</td>
                <td className="py-2.5 px-2">{r.name}</td>
                <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtNum(r.totalWorkers)}</td>
                <td className="py-2.5 px-2 tabular text-right font-medium">{fmtPct(r.invalidPct)}</td>
                <td className={`py-2.5 pl-2 pr-4 tabular text-right ${d.className}`}>{d.text}</td>
              </tr>
            );
          })}
          {total && (
            <tr className="bg-surface-0 font-medium">
              <td className="py-2.5 pl-4 pr-2" colSpan={2}>
                {total.code}
              </td>
              <td className="py-2.5 px-2 tabular text-right">{fmtNum(total.totalWorkers)}</td>
              <td className="py-2.5 px-2 tabular text-right">{fmtPct(total.invalidPct)}</td>
              <td className="py-2.5 pl-2 pr-4 text-right">—</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function DataQualityClient({ initial }: { initial: DataQualityResponse }) {
  const [data, setData] = useState(initial);
  const [refreshing, setRefreshing] = useState(false);

  const avgIgi = useMemo(() => {
    const scores = data.igi.map((r) => r.igiScore).filter((s): s is number => s !== null);
    if (scores.length === 0) return null;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [data.igi]);

  const belowThreshold = useMemo(
    () => data.igi.filter((r) => r.igiScore !== null && r.igiScore < 5).length,
    [data.igi]
  );

  const executiveSummary = useMemo(() => buildIgiExecutiveSummary(data.igi), [data.igi]);

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/data-quality", { cache: "no-store" });
      const json: DataQualityResponse = await res.json();
      setData(json);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div>
      <div className="flex items-center flex-wrap gap-2 justify-between mb-5">
        <div>
          <h1 className="font-display text-[19px] font-medium">Data quality</h1>
          <p className="text-[12.5px] text-ink-500 mt-0.5">
            {data.source === "sheets" ? "Live from Google Sheets" : "Sample data — connect Google Sheets to go live"}
            {" · "}Synced {timeAgo(data.syncedAt)}
            {data.processedDate && ` · As of ${data.processedDate}`}
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={refreshing}
          className="shrink-0 flex items-center gap-1.5 text-[12.5px] border border-line rounded px-3 py-1.5 hover:bg-surface-1 disabled:opacity-50"
        >
          <RefreshCw size={13} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <ExecutiveSummary summary={executiveSummary} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <KpiCard label="National avg. IGI score" value={fmtScore(avgIgi)} tone="neutral" />
        <KpiCard label="Regions below threshold (5.0)" value={belowThreshold} tone="brick" />
        <KpiCard
          label="TK Baru — NIK belum padan"
          value={fmtPct(data.tkBaruTotal?.invalidPct ?? null)}
          tone="amber"
        />
        <KpiCard
          label="TK Aktif — NIK belum padan"
          value={fmtPct(data.tkAktifTotal?.invalidPct ?? null)}
          tone="teal"
        />
      </div>

      <div className="mb-5">
        <IgiChart regions={data.igi} />
      </div>

      <div className="mb-5">
        <p className="text-[13px] font-medium text-ink-700 mb-2">IGI ranking by region</p>
        <IgiTable regions={data.igi} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div>
          <p className="text-[13px] font-medium text-ink-700 mb-2">TK Baru — NIK validity</p>
          <NikTable rows={data.tkBaru} total={data.tkBaruTotal} />
        </div>
        <div>
          <p className="text-[13px] font-medium text-ink-700 mb-2">TK Aktif — NIK validity</p>
          <NikTable rows={data.tkAktif} total={data.tkAktifTotal} />
        </div>
      </div>
    </div>
  );
}
