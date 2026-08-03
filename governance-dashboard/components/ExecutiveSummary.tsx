"use client";

import { ReactNode, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { IgiExecutiveSummary } from "@/lib/igi-summary";

// Priority Matrix tiers (SCORING_METHOD.md §12) translated for Indonesian display copy.
const PRIORITY_ID: Record<string, string> = {
  Critical: "Kritis",
  High: "Tinggi",
  Medium: "Sedang",
};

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

export default function ExecutiveSummary({ summary }: { summary: IgiExecutiveSummary | null }) {
  const [open, setOpen] = useState(false);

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
        <span className="text-[11px] uppercase tracking-wide text-ink-500 font-medium">
          Executive summary
        </span>
      </button>

      {open && (
        <div className="px-5 pb-5">
          {!summary ? (
            <p className="text-[13px] text-ink-500">
              Ringkasan eksekutif tidak tersedia — tidak ada skor IGI pada data saat ini.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              <Section title="Kinerja keseluruhan" color={ACCENT.overall}>
                Skor IGI nasional berada di <V color={ACCENT.overall}>{fmt(summary.avgIgi)}</V>,
                mencerminkan tata kelola data yang secara umum masih dalam tahap berkembang.
                Kesenjangan <V color={ACCENT.overall}>{fmt(summary.gap)} poin</V> antara Kanwil
                terbaik dan terlemah menunjukkan kematangan governance yang belum merata.
              </Section>

              <Section title="Kanwil terbaik" color={ACCENT.best}>
                <V color={ACCENT.best}>{summary.best.name}</V> memimpin dengan skor{" "}
                <V color={ACCENT.best}>{fmt(summary.best.igiScore)}</V>, ditopang kedisiplinan
                menjaga kelengkapan dan keakuratan data secara konsisten. Praktik di Kanwil ini
                layak dijadikan acuan bagi wilayah lain.
              </Section>

              <Section title="Kanwil perlu perhatian" color={ACCENT.worst}>
                <V color={ACCENT.worst}>{summary.worst.name}</V> tertinggal di angka{" "}
                <V color={ACCENT.worst}>{fmt(summary.worst.igiScore)}</V>, dengan celah data yang
                cukup besar untuk segera ditindaklanjuti. Tanpa intervensi terarah, kesenjangan ini
                berisiko melebar dan menekan skor nasional.
              </Section>

              <Section title="Kekuatan utama" color={ACCENT.strongest}>
                <V color={ACCENT.strongest}>{summary.strongest.label}</V> menjadi titik terkuat
                secara nasional dengan rata-rata{" "}
                <V color={ACCENT.strongest}>{fmt(summary.strongest.avg)}</V>, menandakan proses
                terkait sudah berjalan cukup baik di sebagian besar Kanwil. Kekuatan ini bisa
                menjadi fondasi untuk mendorong perbaikan pada metrik lain.
              </Section>

              <Section title="Area perbaikan" color={ACCENT.weakest}>
                <V color={ACCENT.weakest}>{summary.weakest.label}</V> menjadi titik terlemah dengan
                rata-rata <V color={ACCENT.weakest}>{fmt(summary.weakest.avg)}</V>, dan menjadi
                penghambat utama kenaikan skor IGI secara nasional. Perbaikan pada metrik ini akan
                memberi dampak paling besar terhadap performa keseluruhan.
              </Section>

              <Section title="Prioritas tindakan" color={ACCENT.priority}>
                Langkah perbaikan sebaiknya difokuskan pada{" "}
                <V color={ACCENT.priority}>{summary.weakest.label}</V> (prioritas{" "}
                <V color={ACCENT.priority}>
                  {PRIORITY_ID[summary.weakest.priority] ?? summary.weakest.priority}
                </V>
                ), karena berdampak paling luas ke seluruh Kanwil. Menutup celah di sini akan
                memberi pengaruh paling signifikan terhadap posisi IGI nasional ke depan.
              </Section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
