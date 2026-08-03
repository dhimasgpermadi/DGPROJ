"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, PieChart } from "lucide-react";
import { getTimeGreeting } from "@/lib/home-insights";

export default function HomeGreeting({ firstName }: { firstName: string }) {
  const [greeting, setGreeting] = useState("Hello");

  // Computed client-side only to avoid a server/client hydration mismatch —
  // "morning" on the server clock can be "evening" for the viewer's timezone.
  useEffect(() => {
    setGreeting(getTimeGreeting(new Date()));
  }, []);

  return (
    <div className="relative overflow-hidden bg-surface-1 border border-line rounded-lg px-6 py-7 mb-5">
      <div className="relative z-10">
        <h1 className="font-display text-[22px] font-medium text-ink-900">
          {greeting}, {firstName}! 👋
        </h1>
        <p className="text-[13px] text-ink-500 mt-1">
          Here&apos;s what&apos;s happening with data governance today.
        </p>
      </div>

      <div className="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 items-center gap-3 opacity-90">
        <div className="w-14 h-14 rounded-2xl bg-teal-100 flex items-center justify-center -rotate-6">
          <BarChart3 size={24} strokeWidth={1.5} className="text-teal-700" />
        </div>
        <div className="w-16 h-16 rounded-2xl bg-[#E4EEE7] flex items-center justify-center -translate-y-3">
          <TrendingUp size={26} strokeWidth={1.5} className="text-[#3F6B4C]" />
        </div>
        <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center rotate-6 translate-y-2">
          <PieChart size={24} strokeWidth={1.5} className="text-amber-600" />
        </div>
      </div>
    </div>
  );
}
