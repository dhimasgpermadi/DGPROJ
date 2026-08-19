"use client";

import { RequestStatus } from "@/lib/types";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

export const STATUS_STYLE: Record<RequestStatus, { className: string }> = {
  received: { className: "bg-surface-2 text-ink-700" },
  disposed: { className: "bg-teal-100 text-teal-700" },
  in_progress: { className: "bg-amber-100 text-amber-600" },
  done: { className: "bg-[#E4EEE7] text-[#3F6B4C]" },
  on_hold: { className: "bg-brick-100 text-brick-600" },
};

export function statusLabel(t: Dictionary, status: RequestStatus): string {
  const map: Record<RequestStatus, string> = {
    received: t.dataRequestsPage.received,
    disposed: t.dataRequestsPage.disposed,
    in_progress: t.dataRequestsPage.inProgress,
    done: t.dataRequestsPage.done,
    on_hold: t.dataRequestsPage.onHold,
  };
  return map[status];
}

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-block text-[11px] font-medium rounded px-2 py-0.5 whitespace-nowrap ${STATUS_STYLE[status].className}`}
    >
      {statusLabel(t, status)}
    </span>
  );
}
