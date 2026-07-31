import { RequestStatus } from "@/lib/types";

export const STATUS_STYLE: Record<RequestStatus, { label: string; className: string }> = {
  received: { label: "Received", className: "bg-surface-2 text-ink-700" },
  disposed: { label: "Disposed", className: "bg-teal-100 text-teal-700" },
  in_progress: { label: "In progress", className: "bg-amber-100 text-amber-600" },
  done: { label: "Done", className: "bg-[#E4EEE7] text-[#3F6B4C]" },
  on_hold: { label: "On hold", className: "bg-brick-100 text-brick-600" },
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className={`inline-block text-[11px] font-medium rounded px-2 py-0.5 whitespace-nowrap ${s.className}`}
    >
      {s.label}
    </span>
  );
}
