"use client";

import { useLanguage } from "@/lib/language-context";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-line bg-surface-1 py-3 px-8 text-center text-[12px] text-ink-500">
      {t.footer.text}
    </footer>
  );
}
