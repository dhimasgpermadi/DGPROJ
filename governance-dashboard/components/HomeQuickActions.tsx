import Link from "next/link";
import {
  Plus,
  Bot,
  ClipboardList,
  BarChart3,
  Database,
  ShieldCheck,
  FileText,
  Sparkles,
  LucideIcon,
} from "lucide-react";

interface Action {
  label: string;
  sub: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  href?: string;
}

const ACTIONS: Action[] = [
  { label: "Create Request", sub: "Submit new data request", icon: Plus, iconBg: "#E3F0EF", iconColor: "#175860" },
  { label: "AI Assistant", sub: "Ask anything about data", icon: Bot, iconBg: "#E3F0EF", iconColor: "#175860" },
  {
    label: "Data Requests",
    sub: "Manage all requests",
    icon: ClipboardList,
    iconBg: "#E3F0EF",
    iconColor: "#1F6F78",
    href: "/data-requests",
  },
  {
    label: "Data Quality",
    sub: "Monitor data quality",
    icon: BarChart3,
    iconBg: "#EDE7F3",
    iconColor: "#5B4B8C",
    href: "/data-quality",
  },
  { label: "Data Catalog", sub: "Explore data assets", icon: Database, iconBg: "#E3F0EF", iconColor: "#175860" },
  { label: "Data Privacy", sub: "Privacy & compliance", icon: ShieldCheck, iconBg: "#F5E2DF", iconColor: "#943530" },
  { label: "SOP Center", sub: "Policies & procedures", icon: FileText, iconBg: "#EEF0EE", iconColor: "#3A4450" },
  { label: "AI Insights", sub: "AI-powered analytics", icon: Sparkles, iconBg: "#F6ECD9", iconColor: "#96692A" },
];

export default function HomeQuickActions() {
  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <p className="text-[13px] font-medium text-ink-700 mb-3">Quick Actions</p>
      <div className="grid grid-cols-2 gap-2.5">
        {ACTIONS.map((a) => {
          const content = (
            <>
              <div
                className="w-8 h-8 rounded flex items-center justify-center mb-2"
                style={{ backgroundColor: a.iconBg, color: a.iconColor }}
              >
                <a.icon size={15} strokeWidth={1.75} />
              </div>
              <p className="text-[12.5px] font-medium text-ink-900">{a.label}</p>
              <p className="text-[11px] text-ink-500">{a.sub}</p>
            </>
          );
          if (!a.href) {
            return (
              <div key={a.label} className="border border-line rounded-lg p-3 opacity-60 relative">
                {content}
                <span className="absolute top-2 right-2 text-[9px] uppercase tracking-wide border border-line rounded px-1.5 py-0.5 text-ink-500">
                  soon
                </span>
              </div>
            );
          }
          return (
            <Link key={a.label} href={a.href} className="border border-line rounded-lg p-3 hover:bg-surface-0">
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
