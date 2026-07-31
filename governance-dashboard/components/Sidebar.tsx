import {
  LayoutDashboard,
  ClipboardList,
  Database,
  BookOpen,
  ShieldCheck,
  FileText,
  Sparkles,
  Settings,
  BarChart3,
} from "lucide-react";

const liveModules = [
  { label: "Dashboard", icon: LayoutDashboard, active: false },
  { label: "Data Requests", icon: ClipboardList, active: true },
];

const upcomingModules = [
  { label: "Data Quality", icon: BarChart3 },
  { label: "Data Catalog", icon: Database },
  { label: "Business Glossary", icon: BookOpen },
  { label: "Data Privacy", icon: ShieldCheck },
  { label: "SOP & Policy Center", icon: FileText },
  { label: "AI Insights", icon: Sparkles },
];

export default function Sidebar() {
  return (
    <aside className="w-[220px] shrink-0 bg-ink-900 text-white/90 flex flex-col py-5 px-3">
      <div className="px-2 pb-5">
        <p className="font-display font-medium text-[15px] leading-tight">
          Data Governance
        </p>
        <p className="text-[11px] text-white/45 mt-0.5">Registry &amp; Reporting</p>
      </div>

      <nav className="flex flex-col gap-0.5">
        {liveModules.map((m) => (
          <div
            key={m.label}
            className={`flex items-center gap-2.5 rounded px-3 py-2 text-[13px] ${
              m.active
                ? "bg-teal-600 text-white font-medium"
                : "text-white/70 hover:bg-white/5 cursor-pointer"
            }`}
          >
            <m.icon size={16} strokeWidth={1.75} />
            {m.label}
          </div>
        ))}
      </nav>

      <div className="h-px bg-white/10 my-3 mx-1" />

      <nav className="flex flex-col gap-0.5">
        {upcomingModules.map((m) => (
          <div
            key={m.label}
            className="flex items-center gap-2.5 rounded px-3 py-2 text-[13px] text-white/35"
          >
            <m.icon size={16} strokeWidth={1.75} />
            <span className="flex-1">{m.label}</span>
            <span className="text-[9px] uppercase tracking-wide border border-white/15 rounded px-1.5 py-0.5">
              soon
            </span>
          </div>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 rounded px-3 py-2 text-[13px] text-white/50">
        <Settings size={16} strokeWidth={1.75} />
        Settings
      </div>
    </aside>
  );
}
