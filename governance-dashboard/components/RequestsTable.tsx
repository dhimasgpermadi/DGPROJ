import { DataRequest } from "@/lib/types";
import { categoryColor } from "@/lib/category-colors";
import StatusBadge from "./StatusBadge";

function slaLabel(r: DataRequest): { text: string; tone: "ok" | "warn" | "over" | "none" } {
  if (r.status === "done") return { text: "—", tone: "none" };
  if (!r.memoDeadline) return { text: "—", tone: "none" };
  const days = Math.ceil(
    (new Date(r.memoDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (days < 0) return { text: `${Math.abs(days)}d over`, tone: "over" };
  if (days <= 2) return { text: `${days}d left`, tone: "warn" };
  return { text: `${days}d left`, tone: "ok" };
}

const SLA_CLASS: Record<string, string> = {
  ok: "bg-[#E4EEE7] text-[#3F6B4C]",
  warn: "bg-amber-100 text-amber-600",
  over: "bg-brick-100 text-brick-600",
  none: "text-ink-500",
};

export default function RequestsTable({
  requests,
  onSelect,
  selectedId,
}: {
  requests: DataRequest[];
  onSelect: (r: DataRequest) => void;
  selectedId?: string;
}) {
  if (requests.length === 0) {
    return (
      <div className="border border-line rounded-lg py-14 text-center text-[13px] text-ink-500 bg-surface-1">
        No requests match these filters.
      </div>
    );
  }

  return (
    <div className="border border-line rounded-lg bg-surface-1 overflow-hidden">
      <table className="w-full text-[13px] border-collapse" style={{ tableLayout: "fixed" }}>
        <thead>
          <tr className="border-b border-line text-left text-ink-500">
            <th className="font-medium py-2.5 pl-4 pr-2 w-[15%]">Memo no.</th>
            <th className="font-medium py-2.5 px-2 w-[30%]">Subject</th>
            <th className="font-medium py-2.5 px-2 w-[13%]">Sender</th>
            <th className="font-medium py-2.5 px-2 w-[14%]">PIC teknis</th>
            <th className="font-medium py-2.5 px-2 w-[13%]">SLA</th>
            <th className="font-medium py-2.5 pl-2 pr-4 w-[15%]">Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const sla = slaLabel(r);
            const active = r.id === selectedId;
            return (
              <tr
                key={r.id}
                onClick={() => onSelect(r)}
                className={`border-b border-line last:border-0 cursor-pointer ${
                  active ? "bg-teal-100/50" : "hover:bg-surface-0"
                }`}
                style={{ borderLeft: `3px solid ${categoryColor(r.category)}` }}
              >
                <td className="py-2.5 pl-4 pr-2 tabular whitespace-nowrap">{r.memoNumber}</td>
                <td className="py-2.5 px-2 truncate max-w-0">{r.subject}</td>
                <td className="py-2.5 px-2 text-ink-500 whitespace-nowrap">{r.sender ?? "—"}</td>
                <td className="py-2.5 px-2 text-ink-500 truncate max-w-0">
                  {r.picTeknis.join(", ") || "—"}
                </td>
                <td className="py-2.5 px-2">
                  <span className={`text-[11px] rounded px-2 py-0.5 whitespace-nowrap ${SLA_CLASS[sla.tone]}`}>
                    {sla.text}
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
