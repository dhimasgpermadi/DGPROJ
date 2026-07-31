"use client";

import { Search } from "lucide-react";
import { useSearch } from "@/lib/search-context";

export default function TopBar() {
  const { search, setSearch } = useSearch();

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
      <div className="ml-auto w-8 h-8 rounded-full bg-teal-100 text-teal-700 text-[12px] font-medium flex items-center justify-center">
        MR
      </div>
    </header>
  );
}
