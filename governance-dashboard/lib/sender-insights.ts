import { DataRequest } from "@/lib/types";
import { senderFullName } from "@/lib/sender-reference";
import { TOPIC_KEYWORDS } from "@/lib/subject-topics";

export interface SenderStat {
  code: string;
  fullName: string;
  count: number;
  pct: number;
  dominantTopic: string | null;
  done: number;
  inProgress: number;
  onHold: number;
  disposed: number;
}

export function computeTopSenders(requests: DataRequest[], topN: number): SenderStat[] {
  const total = requests.length;
  if (total === 0) return [];

  const bySender = new Map<string, DataRequest[]>();
  for (const r of requests) {
    const code = r.sender ?? "—";
    const bucket = bySender.get(code) ?? [];
    bucket.push(r);
    bySender.set(code, bucket);
  }

  const stats: SenderStat[] = Array.from(bySender.entries()).map(([code, reqs]) => {
    const subjects = reqs.map((r) => ` ${(r.subject ?? "").toLowerCase()} `);
    const topicRanking = Object.entries(TOPIC_KEYWORDS)
      .map(([label, kws]) => [label, subjects.filter((s) => kws.some((kw) => s.includes(kw))).length] as const)
      .filter(([, c]) => c > 0)
      .sort((a, b) => b[1] - a[1]);

    return {
      code,
      fullName: senderFullName(code),
      count: reqs.length,
      pct: Math.round((reqs.length / total) * 1000) / 10,
      dominantTopic: topicRanking[0]?.[0] ?? null,
      done: reqs.filter((r) => r.status === "done").length,
      inProgress: reqs.filter((r) => r.status === "in_progress").length,
      onHold: reqs.filter((r) => r.status === "on_hold").length,
      disposed: reqs.filter((r) => r.status === "disposed").length,
    };
  });

  return stats.sort((a, b) => b.count - a.count).slice(0, topN);
}
