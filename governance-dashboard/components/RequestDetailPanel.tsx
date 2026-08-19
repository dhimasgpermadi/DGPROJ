"use client";

import { X } from "lucide-react";
import { DataRequest } from "@/lib/types";
import { categoryColor } from "@/lib/category-colors";
import { useLanguage } from "@/lib/language-context";
import StatusBadge from "./StatusBadge";

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-[11.5px] text-ink-500 mb-0.5">{label}</p>
      <p className="text-[13px]">{value || "—"}</p>
    </div>
  );
}

export default function RequestDetailPanel({
  request,
  onClose,
}: {
  request: DataRequest | null;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  if (!request) return null;
  const r = request;
  const d = t.dataRequestsPage;

  return (
    <>
      <div className="fixed inset-0 bg-ink-900/20 z-40" onClick={onClose} />
      <aside className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-surface-1 border-l border-line z-50 overflow-y-auto shadow-xl">
        <div
          className="h-1"
          style={{ backgroundColor: categoryColor(r.category) }}
        />
        <div className="p-5">
          <div className="flex items-start justify-between mb-1">
            <p className="font-display font-medium text-[15px] tabular">{r.memoNumber}</p>
            <button
              onClick={onClose}
              className="text-ink-500 hover:text-ink-900 -mt-1 -mr-1 p-1"
              aria-label={d.detailCloseDetails}
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
          <p className="text-[13px] text-ink-700 mb-3">{r.subject}</p>
          <StatusBadge status={r.status} />

          <div className="h-px bg-line my-4" />

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
            {d.detailMemoDetails}
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label={d.detailSender} value={r.sender} />
            <Field label={d.detailRequestDate} value={r.requestDate} />
            <Field label={d.detailCategory} value={r.category} />
            <Field label={d.detailType} value={r.type} />
            <Field label={d.detailDifficulty} value={r.difficulty} />
            <Field label={d.detailFrequency} value={r.frequency} />
          </div>

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">{d.detailSla}</p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label={d.detailSlaDays} value={r.slaDays != null ? String(r.slaDays) : null} />
            <Field label={d.detailMemoDeadline} value={r.memoDeadline} />
            <Field label={d.detailDaysToClose} value={r.daysToClose != null ? String(r.daysToClose) : null} />
          </div>

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
            {d.detailDispositionAssignment}
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label={d.detailDispositionDate} value={r.dispositionDate} />
            <Field label={d.detailRoutedTo} value={r.dispositionTarget} />
            <Field label={d.detailPicLiaison} value={r.picLiaison} />
            <Field label={d.detailPicTeknis} value={r.picTeknis.join(", ") || null} />
          </div>

          {(r.tempTableName || r.tempTableCreatedAt) && (
            <>
              <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
                {d.detailTempTable}
              </p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <Field label={d.detailTableName} value={r.tempTableName} />
                <Field label={d.detailCreated} value={r.tempTableCreatedAt} />
                <Field label={d.detailScheduledDelete} value={r.tempTableDeleteAt} />
              </div>
            </>
          )}

          {r.progressNote && (
            <>
              <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
                {d.detailProgressNote}
              </p>
              <p className="text-[13px] mb-5">{r.progressNote}</p>
            </>
          )}

          {r.flagging && (
            <div className="bg-brick-100 text-brick-600 text-[12.5px] rounded px-3 py-2">
              {d.detailFlagged}: {r.flagging}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
