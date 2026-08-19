"use client";

import { useMemo, useState } from "react";
import { RefreshCw, ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { DataQualityResponse, NikValidity, RegionQuality } from "@/lib/types";
import { buildIgiExecutiveSummary } from "@/lib/igi-summary";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";
import KpiCard from "./KpiCard";
import IgiChart from "./IgiChart";
import ExecutiveSummary from "./ExecutiveSummary";

function timeAgo(iso: string, language: "en" | "id"): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (language === "id") {
    if (mins < 1) return "baru saja";
    if (mins < 60) return `${mins} menit lalu`;
    return `${Math.round(mins / 60)} jam lalu`;
  }
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  return `${Math.round(mins / 60)}h ago`;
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

function IgiTable({ regions, t }: { regions: RegionQuality[]; t: Dictionary }) {
  const [sort, setSort] = useState<SortState<IgiSortKey>>({ key: "igiScore", dir: "desc" });
  const q = t.dataQualityPage;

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
            {th(q.colKode, "code", "pl-4 pr-2")}
            {th(q.colRegion, "name", "px-2")}
            {th(q.colNilaiIgi, "igiScore", "px-2 text-right", "right")}
            {th(q.colDuplikasi, "duplicationScore", "px-2 text-right", "right")}
            {th(q.colKelengkapanPkbu, "pkbuCompletenessScore", "px-2 text-right", "right")}
            {th(q.colKelengkapanTkAktif, "activeCompletenessScore", "px-2 text-right", "right")}
            {th(q.colKelengkapanTkNonAktif, "inactiveCompletenessScore", "px-2 text-right", "right")}
            {th(q.colTotalNilai, "totalScore", "pl-2 pr-4 text-right", "right")}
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

function NikTable({ rows, total, t }: { rows: NikValidity[]; total: NikValidity | null; t: Dictionary }) {
  const [sort, setSort] = useState<SortState<NikSortKey>>({ key: "invalidPct", dir: "desc" });
  const q = t.dataQualityPage;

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
            {th(q.colKode, "code", "pl-4 pr-2")}
            {th(q.colRegion, "name", "px-2")}
            {th(q.colTotalTk, "totalWorkers", "px-2 text-right", "right")}
            {th(q.colNikBelumPadan, "invalidPct", "px-2 text-right", "right")}
            {th(q.colVsBulanLalu, "deltaVsLastMonth", "pl-2 pr-4 text-right", "right")}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const delta = fmtDelta(r.deltaVsLastMonth);
            return (
              <tr key={r.code} className="border-b border-line last:border-0 hover:bg-surface-0">
                <td className="py-2.5 pl-4 pr-2 tabular text-ink-500">{r.code}</td>
                <td className="py-2.5 px-2">{r.name}</td>
                <td className="py-2.5 px-2 tabular text-right text-ink-500">{fmtNum(r.totalWorkers)}</td>
                <td className="py-2.5 px-2 tabular text-right font-medium">{fmtPct(r.invalidPct)}</td>
                <td className={`py-2.5 pl-2 pr-4 tabular text-right ${delta.className}`}>{delta.text}</td>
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
  const { t, language } = useLanguage();
  const q = t.dataQualityPage;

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
          <h1 className="font-display text-[19px] font-medium">{q.title}</h1>
          <p className="text-[12.5px] text-ink-500 mt-0.5">
            {data.source === "sheets" ? t.dashboard.liveFromSheets : t.dashboard.sampleData}
            {" · "}
            {t.dashboard.synced} {timeAgo(data.syncedAt, language)}
            {data.processedDate && ` · ${q.asOf} ${data.processedDate}`}
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={refreshing}
          className="shrink-0 flex items-center gap-1.5 text-[12.5px] border border-line rounded px-3 py-1.5 hover:bg-surface-1 disabled:opacity-50"
        >
          <RefreshCw size={13} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
          {t.common.refresh}
        </button>
      </div>

      <ExecutiveSummary summary={executiveSummary} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <KpiCard label={q.kpiAvgIgi} value={fmtScore(avgIgi)} tone="neutral" />
        <KpiCard label={q.kpiBelowThreshold} value={belowThreshold} tone="brick" />
        <KpiCard label={q.kpiTkBaru} value={fmtPct(data.tkBaruTotal?.invalidPct ?? null)} tone="amber" />
        <KpiCard label={q.kpiTkAktif} value={fmtPct(data.tkAktifTotal?.invalidPct ?? null)} tone="teal" />
      </div>

      <div className="mb-5">
        <IgiChart regions={data.igi} />
      </div>

      <div className="mb-5">
        <p className="text-[13px] font-medium text-ink-700 mb-2">{q.igiRankingTitle}</p>
        <IgiTable regions={data.igi} t={t} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div>
          <p className="text-[13px] font-medium text-ink-700 mb-2">{q.tkBaruTitle}</p>
          <NikTable rows={data.tkBaru} total={data.tkBaruTotal} t={t} />
        </div>
        <div>
          <p className="text-[13px] font-medium text-ink-700 mb-2">{q.tkAktifTitle}</p>
          <NikTable rows={data.tkAktif} total={data.tkAktifTotal} t={t} />
        </div>
      </div>
    </div>
  );
}
