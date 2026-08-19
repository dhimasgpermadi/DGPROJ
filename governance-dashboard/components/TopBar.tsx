"use client";

import { useEffect, useRef, useState } from "react";
import { Search, User, LogOut, ChevronDown, Bell, Menu } from "lucide-react";
import { useSearch } from "@/lib/search-context";
import { useSidebar } from "@/lib/sidebar-context";
import { useLanguage } from "@/lib/language-context";
import { CURRENT_USER } from "@/lib/current-user";
import LanguageToggle from "./LanguageToggle";

export default function TopBar() {
  const { search, setSearch } = useSearch();
  const { toggle: toggleSidebar } = useSidebar();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 border-b border-line flex items-center px-4 sm:px-6 lg:px-8 gap-2 sm:gap-4 bg-surface-1">
      <button
        onClick={toggleSidebar}
        className="lg:hidden shrink-0 flex items-center justify-center w-8 h-8 rounded hover:bg-surface-0"
        aria-label={t.topbar.openMenu}
      >
        <Menu size={18} strokeWidth={1.75} className="text-ink-700" />
      </button>

      <div className="relative min-w-0 flex-1 sm:max-w-[360px]">
        <Search
          size={15}
          strokeWidth={1.75}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
        />
        <input
          placeholder={t.topbar.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-[13px] rounded border border-line bg-surface-0 focus:bg-surface-1 outline-none"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <LanguageToggle />

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex items-center justify-center w-8 h-8 rounded-full hover:bg-surface-0"
          >
            <Bell size={16} strokeWidth={1.75} className="text-ink-500" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-brick-500" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-line bg-surface-1 shadow-lg p-4 z-20">
              <p className="text-[13px] font-medium text-ink-900 mb-1">{t.topbar.notifications}</p>
              <p className="text-[12.5px] text-ink-500">{t.topbar.notificationsEmpty}</p>
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 hover:bg-surface-0"
          >
            <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 text-[12px] font-medium flex items-center justify-center">
              {CURRENT_USER.initials}
            </div>
            <ChevronDown size={14} strokeWidth={1.75} className="text-ink-500" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-lg border border-line bg-surface-1 shadow-lg py-1 z-20">
              <div className="px-3 py-2.5 flex items-center gap-2.5 border-b border-line">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 text-[12px] font-medium flex items-center justify-center shrink-0">
                  {CURRENT_USER.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink-900 truncate">{CURRENT_USER.name}</p>
                  <p className="text-[11px] text-ink-500 truncate">{CURRENT_USER.email}</p>
                </div>
              </div>

              <button
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-ink-700 hover:bg-surface-0 text-left"
              >
                <User size={15} strokeWidth={1.75} />
                {t.topbar.profile}
              </button>

              <button
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-brick-500 hover:bg-brick-100 text-left"
              >
                <LogOut size={15} strokeWidth={1.75} />
                {t.topbar.logOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
