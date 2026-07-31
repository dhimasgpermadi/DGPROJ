export default function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="bg-surface-1 border border-line rounded-lg px-4 py-3.5 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-teal-600" />
      <p className="text-[12.5px] text-ink-500">{label}</p>
      <p className="font-display text-[26px] font-medium leading-tight mt-1 tabular">
        {value}
      </p>
      {sub && <p className="text-[11.5px] text-ink-500 mt-0.5">{sub}</p>}
    </div>
  );
}
