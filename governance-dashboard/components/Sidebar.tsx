"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  ClipboardList,
  Database,
  BookOpen,
  ShieldCheck,
  FileText,
  Sparkles,
  Settings,
  BarChart3,
  X,
} from "lucide-react";
import { useSidebar } from "@/lib/sidebar-context";

const homeModule = { label: "Home", icon: Home, href: "/" };

// Sub-items shown under the "Dashboard" section. Add more entries here
// as additional dashboards/reports come online.
const dashboardModules = [
  { label: "Data Requests", icon: ClipboardList, href: "/data-requests" },
  { label: "Data Quality", icon: BarChart3, href: "/data-quality" },
];

const upcomingModules = [
  { label: "Data Catalog", icon: Database },
  { label: "Business Glossary", icon: BookOpen },
  { label: "Data Privacy", icon: ShieldCheck },
  { label: "SOP & Policy Center", icon: FileText },
  { label: "AI Insights", icon: Sparkles },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { open, close } = useSidebar();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-ink-900/40 z-40 lg:hidden" onClick={close} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[240px] shrink-0 bg-ink-900 text-white/90 flex flex-col py-5 px-3 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-[220px] lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between px-2 pb-5">
          <div className="flex-1">
            <Image
              src="/logo-bpjstk-white.png"
              alt="BPJSTK"
              width={140}
              height={32}
              className="h-8 w-auto mb-3 mx-auto"
            />
            <p className="font-display font-medium text-[15px] leading-tight">
              Data Governance Portal
            </p>
            <p className="text-[11px] text-white/45 mt-0.5">Registry &amp; Reporting</p>
          </div>
          <button
            onClick={close}
            className="lg:hidden text-white/60 hover:text-white p-1 -mt-1 -mr-1"
            aria-label="Close menu"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 mb-3">
          <Link
            href={homeModule.href}
            onClick={close}
            className={`flex items-center gap-2.5 rounded px-3 py-2 text-[13px] ${
              pathname === homeModule.href
                ? "bg-teal-600 text-white font-medium"
                : "text-white/70 hover:bg-white/5"
            }`}
          >
            <homeModule.icon size={15} strokeWidth={1.75} />
            {homeModule.label}
          </Link>
        </nav>

        <div className="px-3 pb-1 flex items-center gap-2 text-white/50 text-[11px] uppercase tracking-wide font-medium">
          <LayoutDashboard size={14} strokeWidth={1.75} />
          Dashboard
        </div>
        <nav className="flex flex-col gap-0.5">
          {dashboardModules.map((m) => {
            const active = pathname === m.href;
            return (
              <Link
                key={m.label}
                href={m.href}
                onClick={close}
                className={`flex items-center gap-2.5 rounded pl-7 pr-3 py-2 text-[13px] ${
                  active
                    ? "bg-teal-600 text-white font-medium"
                    : "text-white/70 hover:bg-white/5"
                }`}
              >
                <m.icon size={15} strokeWidth={1.75} />
                {m.label}
              </Link>
            );
          })}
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
    </>
  );
}
