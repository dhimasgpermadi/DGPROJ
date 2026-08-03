import Link from "next/link";
import { ActivityItem } from "@/lib/home-insights";
import StatusBadge from "./StatusBadge";

const STATUS_VERB: Record<ActivityItem["status"], string> = {
  done: "completed",
  disposed: "disposed",
  in_progress: "in progress",
  on_hold: "put on hold",
  received: "created",
};

export default function HomeRecentActivities({ items }: { items: ActivityItem[] }) {
  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-medium text-ink-700">Recent Activities</p>
        <Link href="/data-requests" className="text-[12px] text-teal-700 hover:underline">
          View all →
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-[13px] text-ink-500 py-4 text-center">No recent activity.</p>
      ) : (
        <div className="flex flex-col divide-y divide-line">
          {items.map((it) => (
            <div key={it.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-[13px] text-ink-900 truncate">
                  Request {it.memoNumber} {STATUS_VERB[it.status]}
                </p>
                <p className="text-[11.5px] text-ink-500 truncate">{it.subject ?? "—"}</p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-[11.5px] text-ink-500">{it.relativeLabel}</span>
                <StatusBadge status={it.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
