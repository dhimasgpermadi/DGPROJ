export type KpiTone = "neutral" | "teal" | "amber" | "brick" | "green";

const TONE_STYLE: Record<KpiTone, { bg: string; accent: string }> = {
  neutral: { bg: "bg-surface-1", accent: "bg-teal-600" },
  teal: { bg: "bg-teal-100", accent: "bg-teal-600" },
  amber: { bg: "bg-amber-100", accent: "bg-amber-600" },
  brick: { bg: "bg-brick-100", accent: "bg-brick-600" },
  green: { bg: "bg-[#E4EEE7]", accent: "bg-[#3F6B4C]" },
};

export default function KpiCard({
  label,
  value,
  sub,
  tone = "neutral",
  onClick,
  active,
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: KpiTone;
  onClick?: () => void;
  active?: boolean;
}) {
  const s = TONE_STYLE[tone];
  return (
    <div
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`${s.bg} border border-line rounded-lg px-4 py-3.5 relative overflow-hidden ${
        onClick ? "cursor-pointer outline-none" : ""
      } ${active ? "ring-2 ring-inset ring-ink-900" : ""}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${s.accent}`} />
      <p className="text-[12.5px] text-ink-500">{label}</p>
      <p className="font-display text-[26px] font-medium leading-tight mt-1 tabular">
        {value}
      </p>
      {sub && <p className="text-[11.5px] text-ink-500 mt-0.5">{sub}</p>}
    </div>
  );
}
