"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export default function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const { t } = useLanguage();
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 py-4">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex items-center gap-1 text-[12.5px] border border-line rounded px-2.5 py-1.5 hover:bg-surface-1 disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ChevronLeft size={14} strokeWidth={1.75} />
        {t.dataRequestsPage.prev}
      </button>
      <span className="text-[12.5px] text-ink-500 tabular">{t.dataRequestsPage.pageOf(page, totalPages)}</span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="flex items-center gap-1 text-[12.5px] border border-line rounded px-2.5 py-1.5 hover:bg-surface-1 disabled:opacity-40 disabled:hover:bg-transparent"
      >
        {t.dataRequestsPage.next}
        <ChevronRight size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}
