"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Database,
  BookOpen,
  ShieldCheck,
  FileText,
  Sparkles,
  Settings,
  X,
} from "lucide-react";
import { useSidebar } from "@/lib/sidebar-context";
import { useLanguage } from "@/lib/language-context";
import { Dictionary } from "@/lib/i18n";

interface NavItem {
  label: string;
  icon: typeof ClipboardList;
  href?: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

function buildSections(t: Dictionary): NavSection[] {
  return [
    {
      label: t.sidebar.sectionDataGovernance,
      items: [
        { label: t.sidebar.dataRequests, icon: ClipboardList, href: "/data-requests" },
        { label: t.sidebar.dataQuality, icon: BarChart3, href: "/data-quality" },
      ],
    },
    {
      label: t.sidebar.sectionKnowledge,
      items: [
        { label: t.sidebar.dataCatalog, icon: Database },
        { label: t.sidebar.businessGlossary, icon: BookOpen },
      ],
    },
    {
      label: t.sidebar.sectionPrivacyCompliance,
      items: [
        { label: t.sidebar.dataPrivacy, icon: ShieldCheck },
        { label: t.sidebar.policySop, icon: FileText },
      ],
    },
    {
      label: t.sidebar.sectionIntelligence,
      items: [{ label: t.sidebar.aiInsights, icon: Sparkles }],
    },
  ];
}

export default function Sidebar() {
  const pathname = usePathname();
  const { open, close } = useSidebar();
  const { t } = useLanguage();
  const sections = buildSections(t);

  return (
    <>
      {open && <div className="fixed inset-0 bg-ink-900/40 z-40 lg:hidden" onClick={close} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[240px] shrink-0 bg-ink-900 text-white/90 flex flex-col py-5 px-3 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-[220px] lg:translate-x-0 overflow-y-auto ${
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
            <p className="font-display font-medium text-[15px] leading-tight">{t.sidebar.portalTitle}</p>
            <p className="text-[11px] text-white/45 mt-0.5">{t.sidebar.portalSubtitle}</p>
          </div>
          <button
            onClick={close}
            className="lg:hidden text-white/60 hover:text-white p-1 -mt-1 -mr-1"
            aria-label={t.sidebar.closeMenu}
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 mb-3">
          <Link
            href="/"
            onClick={close}
            className={`flex items-center gap-2.5 rounded px-3 py-2 text-[13px] ${
              pathname === "/" ? "bg-teal-600 text-white font-medium" : "text-white/70 hover:bg-white/5"
            }`}
          >
            <LayoutDashboard size={15} strokeWidth={1.75} />
            {t.sidebar.dashboard}
          </Link>
        </nav>

        <div className="h-px bg-white/10 my-2 mx-1" />

        {sections.map((section) => (
          <div key={section.label} className="mb-1">
            <div className="px-3 pb-1 pt-2 text-white/50 text-[11px] uppercase tracking-wide font-medium">
              {section.label}
            </div>
            <nav className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = item.href && pathname === item.href;
                if (!item.href) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded pl-7 pr-3 py-2 text-[13px] text-white/35"
                    >
                      <item.icon size={15} strokeWidth={1.75} />
                      <span className="flex-1">{item.label}</span>
                      <span className="text-[9px] uppercase tracking-wide border border-white/15 rounded px-1.5 py-0.5">
                        {t.sidebar.soon}
                      </span>
                    </div>
                  );
                }
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={close}
                    className={`flex items-center gap-2.5 rounded pl-7 pr-3 py-2 text-[13px] ${
                      active
                        ? "bg-teal-600 text-white font-medium"
                        : "text-white/70 hover:bg-white/5"
                    }`}
                  >
                    <item.icon size={15} strokeWidth={1.75} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        <div className="mt-auto flex items-center gap-2.5 rounded px-3 py-2 text-[13px] text-white/50">
          <Settings size={16} strokeWidth={1.75} />
          {t.common.settings}
        </div>
      </aside>
    </>
  );
}
