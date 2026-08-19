"use client";

import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";

export default function InfoTooltip({ text, width = 280 }: { text: string; width?: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-ink-500 hover:text-ink-900"
        aria-label="Explain this score"
      >
        <Info size={14} strokeWidth={1.75} />
      </button>
      {open && (
        <div
          className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-30 rounded-lg border border-line bg-surface-1 shadow-lg p-3 text-[12px] leading-relaxed text-ink-700"
          style={{ width }}
        >
          {text}
        </div>
      )}
    </div>
  );
}
