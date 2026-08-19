import { DataRequest } from "./types";
import { Language } from "./i18n";

export type SlaTone = "ok" | "warn" | "over" | "none";

export interface SlaStatus {
  tone: SlaTone;
  daysRemaining: number | null;
}

// The explicit "Deadline di Memo" field is rarely filled in (~10% of requests).
// "Hari SLA" (slaDays) — the business-defined turnaround target — is populated
// for almost every request, so fall back to requestDate + slaDays when there's
// no explicit memo deadline.
function impliedDeadline(r: DataRequest): string | null {
  if (!r.requestDate || r.slaDays === null) return null;
  const d = new Date(r.requestDate);
  d.setDate(d.getDate() + r.slaDays);
  return d.toISOString().slice(0, 10);
}

export function slaStatus(r: DataRequest): SlaStatus {
  if (r.status === "done") return { tone: "none", daysRemaining: null };
  const deadline = r.memoDeadline ?? impliedDeadline(r);
  if (!deadline) return { tone: "none", daysRemaining: null };
  const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { tone: "over", daysRemaining: days };
  if (days <= 2) return { tone: "warn", daysRemaining: days };
  return { tone: "ok", daysRemaining: days };
}

export function isOverdue(r: DataRequest): boolean {
  return slaStatus(r).tone === "over";
}

/** Display text for an SLA status ("5d left" / "5d over" / "5h lagi" / "5h lewat"). */
export function slaText(s: SlaStatus, language: Language): string {
  if (s.tone === "none" || s.daysRemaining === null) return "—";
  const days = Math.abs(s.daysRemaining);
  if (language === "id") {
    return s.tone === "over" ? `${days}h lewat` : `${days}h lagi`;
  }
  return s.tone === "over" ? `${days}d over` : `${days}d left`;
}
