"use client";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { DataRequest } from "@/lib/types";
import { categoryColor } from "@/lib/category-colors";
import { slaStatus, slaText } from "@/lib/sla";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";
import StatusBadge from "./StatusBadge";

const SLA_CLASS: Record<string, string> = {
  ok: "bg-[#E4EEE7] text-[#3F6B4C]",
  warn: "bg-amber-100 text-amber-600",
  over: "bg-brick-100 text-brick-600",
  none: "text-ink-500",
};

export type SortKey =
  | "memoNumber"
  | "subject"
  | "sender"
  | "requestDate"
  | "picTeknis"
  | "picLiaison"
  | "sla"
  | "status";

export interface SortState {
  key: SortKey;
  dir: "asc" | "desc";
}

function columns(t: Dictionary): { key: SortKey; label: string; width: string; thClass: string }[] {
  const d = t.dataRequestsPage;
  return [
    { key: "memoNumber", label: d.colMemoNo, width: "w-[12%]", thClass: "pl-4 pr-2" },
    { key: "subject", label: d.colSubject, width: "w-[22%]", thClass: "px-2" },
    { key: "sender", label: d.colSender, width: "w-[10%]", thClass: "px-2" },
    { key: "requestDate", label: d.colRequestDate, width: "w-[9%]", thClass: "px-2" },
    { key: "picTeknis", label: d.colPicTeknis, width: "w-[11%]", thClass: "px-2" },
    { key: "picLiaison", label: d.colPicLiaison, width: "w-[10%]", thClass: "px-2" },
    { key: "sla", label: d.colSla, width: "w-[11%]", thClass: "px-2" },
    { key: "status", label: d.colStatus, width: "w-[15%]", thClass: "pl-2 pr-4" },
  ];
}

function SortIcon({ active, dir }: { active: boolean; dir?: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} strokeWidth={1.75} className="opacity-30" />;
  return dir === "asc" ? (
    <ArrowUp size={12} strokeWidth={2} />
  ) : (
    <ArrowDown size={12} strokeWidth={2} />
  );
}

export default function RequestsTable({
  requests,
  onSelect,
  selectedId,
  sort,
  onSort,
}: {
  requests: DataRequest[];
  onSelect: (r: DataRequest) => void;
  selectedId?: string;
  sort: SortState | null;
  onSort: (key: SortKey) => void;
}) {
  const { t, language } = useLanguage();

  if (requests.length === 0) {
    return (
      <div className="border border-line rounded-lg py-14 text-center text-[13px] text-ink-500 bg-surface-1">
        {t.dataRequestsPage.noRequestsMatch}
      </div>
    );
  }

  return (
    <div className="border border-line rounded-lg bg-surface-1 overflow-x-auto">
      <table className="w-full min-w-[760px] text-[13px] border-collapse" style={{ tableLayout: "fixed" }}>
        <thead>
          <tr className="border-b border-line text-left text-ink-500">
            {columns(t).map((col) => (
              <th key={col.key} className={`font-medium py-2.5 ${col.thClass} ${col.width}`}>
                <button
                  type="button"
                  onClick={() => onSort(col.key)}
                  className="flex items-center gap-1 hover:text-ink-900"
                >
                  {col.label}
                  <SortIcon active={sort?.key === col.key} dir={sort?.dir} />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const sla = slaStatus(r);
            const active = r.id === selectedId;
            return (
              <tr
                key={r.id}
                onClick={() => onSelect(r)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(r);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${r.memoNumber}`}
                className={`border-b border-line last:border-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
                  active ? "bg-teal-100/50" : "hover:bg-surface-0"
                }`}
                style={{ borderLeft: `3px solid ${categoryColor(r.category)}` }}
              >
                <td className="py-2.5 pl-4 pr-2 tabular truncate max-w-0" title={r.memoNumber}>
                  {r.memoNumber}
                </td>
                <td className="py-2.5 px-2 truncate max-w-0" title={r.subject ?? undefined}>
                  {r.subject}
                </td>
                <td className="py-2.5 px-2 text-ink-500 truncate max-w-0" title={r.sender ?? undefined}>
                  {r.sender ?? "—"}
                </td>
                <td className="py-2.5 px-2 text-ink-500 tabular whitespace-nowrap">
                  {r.requestDate ?? "—"}
                </td>
                <td
                  className="py-2.5 px-2 text-ink-500 truncate max-w-0"
                  title={r.picTeknis.join(", ") || undefined}
                >
                  {r.picTeknis.join(", ") || "—"}
                </td>
                <td className="py-2.5 px-2 text-ink-500 truncate max-w-0" title={r.picLiaison ?? undefined}>
                  {r.picLiaison ?? "—"}
                </td>
                <td className="py-2.5 px-2">
                  <span className={`text-[11px] rounded px-2 py-0.5 whitespace-nowrap ${SLA_CLASS[sla.tone]}`}>
                    {slaText(sla, language)}
                  </span>
                </td>
                <td className="py-2.5 pl-2 pr-4">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
