"use client";

import { ReactNode, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { IgiExecutiveSummary } from "@/lib/igi-summary";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

// One distinct accent per section, so each category reads as its own signal at a glance.
const ACCENT = {
  overall: "#175860", // teal-700 — neutral / overview
  best: "#3F6B4C", // green — positive
  worst: "#943530", // brick-600 — needs attention
  strongest: "#2C8790", // teal-500 — strength
  weakest: "#96692A", // amber-600 — caution
  priority: "#4C5B8C", // indigo — call to action
};

function fmt(n: number): string {
  return n.toFixed(2);
}

function V({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="font-semibold" style={{ color }}>
      {children}
    </span>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide font-semibold mb-1" style={{ color }}>
        {title}
      </p>
      <p className="text-[13px] leading-relaxed text-ink-700">{children}</p>
    </div>
  );
}

function priorityLabel(t: Dictionary, priority: string): string {
  const map: Record<string, string> = {
    Critical: t.dataQualityPage.execPriorityCritical,
    High: t.dataQualityPage.execPriorityHigh,
    Medium: t.dataQualityPage.execPriorityMedium,
  };
  return map[priority] ?? priority;
}

export default function ExecutiveSummary({ summary }: { summary: IgiExecutiveSummary | null }) {
  const [open, setOpen] = useState(false);
  const { t, language } = useLanguage();
  const q = t.dataQualityPage;

  return (
    <div className="border border-line border-l-4 border-l-teal-600 rounded-lg bg-surface-1 mb-5 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-5 py-3.5 text-left hover:bg-surface-0"
      >
        {open ? (
          <ChevronDown size={14} strokeWidth={1.75} className="text-ink-500" />
        ) : (
          <ChevronRight size={14} strokeWidth={1.75} className="text-ink-500" />
        )}
        <span className="text-[11px] uppercase tracking-wide text-ink-500 font-medium">{q.executiveSummary}</span>
      </button>

      {open && (
        <div className="px-5 pb-5">
          {!summary ? (
            <p className="text-[13px] text-ink-500">{q.execUnavailable}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              <Section title={q.execOverallTitle} color={ACCENT.overall}>
                {language === "id" ? (
                  <>
                    Skor IGI nasional berada di <V color={ACCENT.overall}>{fmt(summary.avgIgi)}</V>,
                    mencerminkan tata kelola data yang secara umum masih dalam tahap berkembang.
                    Kesenjangan <V color={ACCENT.overall}>{fmt(summary.gap)} poin</V> antara Kanwil
                    terbaik dan terlemah menunjukkan kematangan tata kelola yang belum merata.
                  </>
                ) : (
                  <>
                    National IGI score stands at <V color={ACCENT.overall}>{fmt(summary.avgIgi)}</V>,
                    reflecting governance maturity that is still developing overall. A{" "}
                    <V color={ACCENT.overall}>{fmt(summary.gap)}-point gap</V> between the strongest
                    and weakest Kanwil points to governance maturity that is far from even.
                  </>
                )}
              </Section>

              <Section title={q.execBestTitle} color={ACCENT.best}>
                {language === "id" ? (
                  <>
                    <V color={ACCENT.best}>{summary.best.name}</V> memimpin dengan skor{" "}
                    <V color={ACCENT.best}>{fmt(summary.best.igiScore)}</V>, ditopang kedisiplinan
                    menjaga kelengkapan dan keakuratan data secara konsisten. Praktik di Kanwil ini
                    layak dijadikan acuan bagi wilayah lain.
                  </>
                ) : (
                  <>
                    <V color={ACCENT.best}>{summary.best.name}</V> leads with a score of{" "}
                    <V color={ACCENT.best}>{fmt(summary.best.igiScore)}</V>, backed by consistent
                    discipline in keeping data complete and accurate. This Kanwil&apos;s practices are
                    worth using as a benchmark for others.
                  </>
                )}
              </Section>

              <Section title={q.execWorstTitle} color={ACCENT.worst}>
                {language === "id" ? (
                  <>
                    <V color={ACCENT.worst}>{summary.worst.name}</V> tertinggal di angka{" "}
                    <V color={ACCENT.worst}>{fmt(summary.worst.igiScore)}</V>, dengan celah data yang
                    cukup besar untuk segera ditindaklanjuti. Tanpa intervensi terarah, kesenjangan ini
                    berisiko melebar dan menekan skor nasional.
                  </>
                ) : (
                  <>
                    <V color={ACCENT.worst}>{summary.worst.name}</V> trails at{" "}
                    <V color={ACCENT.worst}>{fmt(summary.worst.igiScore)}</V>, with a data gap large
                    enough to warrant prompt action. Without targeted intervention, this gap risks
                    widening and dragging down the national score.
                  </>
                )}
              </Section>

              <Section title={q.execStrongestTitle} color={ACCENT.strongest}>
                {language === "id" ? (
                  <>
                    <V color={ACCENT.strongest}>{summary.strongest.label}</V> menjadi titik terkuat
                    secara nasional dengan rata-rata{" "}
                    <V color={ACCENT.strongest}>{fmt(summary.strongest.avg)}</V>, menandakan proses
                    terkait sudah berjalan cukup baik di sebagian besar Kanwil. Kekuatan ini bisa
                    menjadi fondasi untuk mendorong perbaikan pada metrik lain.
                  </>
                ) : (
                  <>
                    <V color={ACCENT.strongest}>{summary.strongest.label}</V> is the strongest point
                    nationally, averaging <V color={ACCENT.strongest}>{fmt(summary.strongest.avg)}</V>,
                    signaling that the related process is running reasonably well across most Kanwil.
                    This strength can serve as a foundation for improving other metrics.
                  </>
                )}
              </Section>

              <Section title={q.execWeakestTitle} color={ACCENT.weakest}>
                {language === "id" ? (
                  <>
                    <V color={ACCENT.weakest}>{summary.weakest.label}</V> menjadi titik terlemah dengan
                    rata-rata <V color={ACCENT.weakest}>{fmt(summary.weakest.avg)}</V>, dan menjadi
                    penghambat utama kenaikan skor IGI secara nasional. Perbaikan pada metrik ini akan
                    memberi dampak paling besar terhadap performa keseluruhan.
                  </>
                ) : (
                  <>
                    <V color={ACCENT.weakest}>{summary.weakest.label}</V> is the weakest point,
                    averaging <V color={ACCENT.weakest}>{fmt(summary.weakest.avg)}</V>, and is the main
                    drag on the national IGI score. Improving this metric would have the largest impact
                    on overall performance.
                  </>
                )}
              </Section>

              <Section title={q.execPriorityTitle} color={ACCENT.priority}>
                {language === "id" ? (
                  <>
                    Langkah perbaikan sebaiknya difokuskan pada{" "}
                    <V color={ACCENT.priority}>{summary.weakest.label}</V> (prioritas{" "}
                    <V color={ACCENT.priority}>{priorityLabel(t, summary.weakest.priority)}</V>), karena
                    berdampak paling luas ke seluruh Kanwil. Menutup celah di sini akan memberi
                    pengaruh paling signifikan terhadap posisi IGI nasional ke depan.
                  </>
                ) : (
                  <>
                    Improvement efforts should focus on{" "}
                    <V color={ACCENT.priority}>{summary.weakest.label}</V> (priority:{" "}
                    <V color={ACCENT.priority}>{priorityLabel(t, summary.weakest.priority)}</V>), since
                    it affects the broadest range of Kanwil. Closing this gap would have the most
                    significant effect on the national IGI position going forward.
                  </>
                )}
              </Section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
