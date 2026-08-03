import { LucideIcon } from "lucide-react";
import { Delta } from "@/lib/home-insights";

export default function HomeStatCard({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  value,
  delta,
  goodDirection = "up",
}: {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  label: string;
  value: number;
  delta: Delta | null;
  goodDirection?: "up" | "down";
}) {
  let deltaClass = "text-ink-500";
  let deltaText = "No comparison yet";
  if (delta) {
    if (delta.direction === "flat") {
      deltaText = "— No change";
    } else {
      const good = delta.direction === goodDirection;
      deltaClass = good ? "text-[#3F6B4C]" : "text-brick-600";
      deltaText = `${delta.direction === "up" ? "↑" : "↓"} ${Math.abs(delta.value)} vs yesterday`;
    }
  }

  return (
    <div className="bg-surface-1 border border-line rounded-lg p-4">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        <Icon size={16} strokeWidth={1.75} />
      </div>
      <p className="text-[12.5px] text-ink-500">{label}</p>
      <p className="font-display text-[26px] font-medium leading-tight mt-1 tabular">{value}</p>
      <p className={`text-[11.5px] mt-1 ${deltaClass}`}>{deltaText}</p>
    </div>
  );
}
