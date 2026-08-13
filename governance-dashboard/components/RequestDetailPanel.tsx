"use client";

import { X } from "lucide-react";
import { DataRequest } from "@/lib/types";
import { categoryColor } from "@/lib/category-colors";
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
  if (!request) return null;
  const r = request;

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
              aria-label="Close details"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
          <p className="text-[13px] text-ink-700 mb-3">{r.subject}</p>
          <StatusBadge status={r.status} />

          <div className="h-px bg-line my-4" />

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
            Memo details
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label="Sender" value={r.sender} />
            <Field label="Request date" value={r.requestDate} />
            <Field label="Category" value={r.category} />
            <Field label="Type" value={r.type} />
            <Field label="Difficulty" value={r.difficulty} />
            <Field label="Frequency" value={r.frequency} />
          </div>

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
            SLA
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label="SLA (days)" value={r.slaDays != null ? String(r.slaDays) : null} />
            <Field label="Memo deadline" value={r.memoDeadline} />
            <Field label="Days to close" value={r.daysToClose != null ? String(r.daysToClose) : null} />
          </div>

          <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
            Disposition &amp; assignment
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <Field label="Disposition date" value={r.dispositionDate} />
            <Field label="Routed to" value={r.dispositionTarget} />
            <Field label="PIC liaison" value={r.picLiaison} />
            <Field label="PIC teknis" value={r.picTeknis.join(", ") || null} />
          </div>

          {(r.tempTableName || r.tempTableCreatedAt) && (
            <>
              <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
                Temp table
              </p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <Field label="Table name" value={r.tempTableName} />
                <Field label="Created" value={r.tempTableCreatedAt} />
                <Field label="Scheduled delete" value={r.tempTableDeleteAt} />
              </div>
            </>
          )}

          {r.progressNote && (
            <>
              <p className="text-[12px] font-medium text-ink-500 uppercase tracking-wide mb-2.5">
                Progress note
              </p>
              <p className="text-[13px] mb-5">{r.progressNote}</p>
            </>
          )}

          {r.flagging && (
            <div className="bg-brick-100 text-brick-600 text-[12.5px] rounded px-3 py-2">
              Flagged: {r.flagging}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
