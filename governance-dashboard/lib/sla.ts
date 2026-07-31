import { DataRequest } from "./types";

export type SlaTone = "ok" | "warn" | "over" | "none";

export interface SlaStatus {
  text: string;
  tone: SlaTone;
  daysRemaining: number | null;
}

export function slaStatus(r: DataRequest): SlaStatus {
  if (r.status === "done") return { text: "—", tone: "none", daysRemaining: null };
  if (!r.memoDeadline) return { text: "—", tone: "none", daysRemaining: null };
  const days = Math.ceil(
    (new Date(r.memoDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (days < 0) return { text: `${Math.abs(days)}d over`, tone: "over", daysRemaining: days };
  if (days <= 2) return { text: `${days}d left`, tone: "warn", daysRemaining: days };
  return { text: `${days}d left`, tone: "ok", daysRemaining: days };
}

export function isOverdue(r: DataRequest): boolean {
  return slaStatus(r).tone === "over";
}
