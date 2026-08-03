"use client";

import { useEffect, useRef, useState } from "react";
import { Search, User, LogOut, ChevronDown } from "lucide-react";
import { useSearch } from "@/lib/search-context";

export default function TopBar() {
  const { search, setSearch } = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 border-b border-line flex items-center px-8 gap-4 bg-surface-1">
      <div className="relative max-w-[360px] flex-1">
        <Search
          size={15}
          strokeWidth={1.75}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
        />
        <input
          placeholder="Search memo number or subject"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-[13px] rounded border border-line bg-surface-0 focus:bg-surface-1 outline-none"
        />
      </div>

      <div className="ml-auto relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 hover:bg-surface-0"
        >
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 text-[12px] font-medium flex items-center justify-center">
            DG
          </div>
          <ChevronDown size={14} strokeWidth={1.75} className="text-ink-500" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-52 rounded-lg border border-line bg-surface-1 shadow-lg py-1 z-20">
            <div className="px-3 py-2.5 flex items-center gap-2.5 border-b border-line">
              <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 text-[12px] font-medium flex items-center justify-center shrink-0">
                DG
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink-900 truncate">
                  Dhimas Gilang
                </p>
                <p className="text-[11px] text-ink-500 truncate">dimbodim@gmail.com</p>
              </div>
            </div>

            <button
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-ink-700 hover:bg-surface-0 text-left"
            >
              <User size={15} strokeWidth={1.75} />
              Profile
            </button>

            <button
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-brick-500 hover:bg-brick-100 text-left"
            >
              <LogOut size={15} strokeWidth={1.75} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
