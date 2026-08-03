"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import Link from "next/link";
import { getTimeGreeting } from "@/lib/home-insights";

export default function HomeDailyBrief({ firstName, paragraphs }: { firstName: string; paragraphs: string[] }) {
  const [greeting, setGreeting] = useState("Hello");
  const [time, setTime] = useState("");

  useEffect(() => {
    const now = new Date();
    setGreeting(getTimeGreeting(now));
    setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }));
  }, []);

  return (
    <div className="bg-teal-100/40 border border-line rounded-lg p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bot size={15} strokeWidth={1.75} className="text-teal-700" />
          <span className="text-[13px] font-medium text-ink-900">AI Daily Brief</span>
        </div>
        {time && <span className="text-[11px] text-ink-500">Generated {time}</span>}
      </div>

      <p className="text-[13.5px] font-medium text-ink-900 mb-2">
        {greeting}, {firstName}.
      </p>
      <div className="text-[13px] text-ink-700 leading-relaxed space-y-2 flex-1">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <Link
        href="/data-quality"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium bg-teal-600 text-white rounded px-3 py-1.5 mt-4 w-fit hover:bg-teal-700"
      >
        Open Full AI Analysis →
      </Link>
    </div>
  );
}
