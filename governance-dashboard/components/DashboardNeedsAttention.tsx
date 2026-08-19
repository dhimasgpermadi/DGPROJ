"use client";

import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { AttentionItem } from "@/lib/governance-health";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

function itemText(t: Dictionary, item: AttentionItem): { title: string; description: string } {
  switch (item.kind) {
    case "overdue":
      return {
        title: t.dashboard.attnOverdueTitle(item.count),
        description:
          item.maxDays !== null ? t.dashboard.attnOverdueDesc(item.maxDays) : t.dashboard.attnOverdueDescGeneric,
      };
    case "dqDecline":
      return { title: t.dashboard.attnDeclineTitle(item.count), description: t.dashboard.attnDeclineDesc };
    case "policyUnavailable":
      return { title: t.dashboard.attnPolicyTitle, description: t.dashboard.attnPolicyDesc };
  }
}

export default function DashboardNeedsAttention({ items }: { items: AttentionItem[] }) {
  const { t } = useLanguage();
  if (items.length === 0) return null;
  const activeCount = items.filter((i) => i.kind !== "policyUnavailable").length;

  return (
    <div className="bg-amber-100/40 border border-amber-100 rounded-lg p-5 mb-5">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={15} strokeWidth={1.75} className="text-amber-600" />
        <p className="text-[15px] font-semibold text-ink-900">{t.dashboard.needsAttention}</p>
        <span className="text-[11px] bg-amber-100 text-amber-600 rounded px-1.5 py-0.5">
          {activeCount} {activeCount === 1 ? t.dashboard.item : t.dashboard.items}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {items.map((item) => {
          const { title, description } = itemText(t, item);
          const content = (
            <>
              <p className="text-[13px] font-medium text-ink-900 mb-0.5">{title}</p>
              <p className="text-[12px] text-ink-500 leading-relaxed">{description}</p>
            </>
          );
          if (item.kind === "policyUnavailable" || item.href === "#") {
            return (
              <div key={item.id} className="bg-surface-1 border border-line rounded-lg p-3.5 opacity-60">
                {content}
              </div>
            );
          }
          return (
            <Link
              key={item.id}
              href={item.href}
              className="bg-surface-1 border border-line rounded-lg p-3.5 hover:border-amber-500 hover:shadow-sm transition-colors flex items-start justify-between gap-2"
            >
              <div>{content}</div>
              <ChevronRight size={14} strokeWidth={1.75} className="text-ink-500 shrink-0 mt-0.5" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
