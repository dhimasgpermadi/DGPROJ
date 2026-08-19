"use client";

import { useLanguage } from "@/lib/language-context";

function FlagEN() {
  return (
    <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] overflow-hidden shrink-0">
      <rect width="24" height="16" fill="#B22234" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => (
        <rect key={y} y={y} width="24" height="1.23" fill="#fff" />
      ))}
      <rect width="10" height="8.6" fill="#3C3B6E" />
    </svg>
  );
}

function FlagID() {
  return (
    <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] overflow-hidden shrink-0">
      <rect width="24" height="8" fill="#CE1126" />
      <rect y="8" width="24" height="8" fill="#fff" />
    </svg>
  );
}

export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      className="flex items-center gap-0.5 border border-line rounded-full p-0.5 shrink-0"
      role="group"
      aria-label={t.topbar.language}
    >
      <button
        onClick={() => setLanguage("en")}
        aria-label="English"
        aria-pressed={language === "en"}
        className={`flex items-center justify-center w-8 h-7 rounded-full transition-colors ${
          language === "en" ? "bg-surface-0 ring-1 ring-teal-500" : "hover:bg-surface-0"
        }`}
      >
        <FlagEN />
      </button>
      <button
        onClick={() => setLanguage("id")}
        aria-label="Bahasa Indonesia"
        aria-pressed={language === "id"}
        className={`flex items-center justify-center w-8 h-7 rounded-full transition-colors ${
          language === "id" ? "bg-surface-0 ring-1 ring-teal-500" : "hover:bg-surface-0"
        }`}
      >
        <FlagID />
      </button>
    </div>
  );
}
