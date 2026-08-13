import {
  Users,
  BarChart3,
  FileText,
  ShieldCheck,
  Wallet,
  Microscope,
  PiggyBank,
  Fingerprint,
  TrendingUp,
  Store,
  Building2,
  HeartPulse,
  Coins,
  Landmark,
  Eye,
  CreditCard,
  CheckCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Trash2,
  Info,
  Calendar,
  LucideIcon,
} from "lucide-react";
import { SenderStat } from "@/lib/sender-insights";

const TOPIC_ICON: Record<string, LucideIcon> = {
  "Kepesertaan": Users,
  "Tenaga Kerja / Pekerja": Briefcase,
  "Laporan": BarChart3,
  "Klaim": FileText,
  "Keuangan": Wallet,
  "Riset / Penelitian / Kajian": Microscope,
  "Audit (BPK/KAP)": ShieldCheck,
  "JHT": PiggyBank,
  "Pemadanan / NIK": Fingerprint,
  "Profil Risiko / Aktuaria": TrendingUp,
  "BPU": Store,
  "Profil Perusahaan / PKBU": Building2,
  "JKK": HeartPulse,
  "Iuran": Coins,
  "JKM": HeartPulse,
  "JP": Landmark,
  "Pengawasan / Dewan Pengawas": Eye,
  "BNBA": CreditCard,
  "Verifikasi": CheckCheck,
  "JKP": Briefcase,
};

const RANK_BADGE: Record<number, string> = {
  0: "bg-amber-400 text-white",
  1: "bg-slate-300 text-slate-700",
  2: "bg-[#C98D5A] text-white",
};

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export default function TopSendersCard({ senders, syncedAt }: { senders: SenderStat[]; syncedAt: string }) {
  if (senders.length === 0) return null;
  const maxCount = senders[0].count;
  const synced = new Date(syncedAt);
  const periodLabel = `${MONTHS_ID[synced.getMonth()]} ${synced.getFullYear()}`;

  return (
    <div className="bg-surface-1 border border-line rounded-lg overflow-hidden flex flex-col h-full">
      <div className="flex items-start justify-between p-4 pb-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Users size={16} strokeWidth={1.75} className="text-teal-700 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink-900">Top senders (by request volume)</p>
            <p className="text-[11.5px] text-ink-500 mt-0.5">
              {senders.length} unit pengirim dengan permintaan terbanyak
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 border border-line rounded-lg px-2.5 py-1 text-[11.5px] text-ink-700 shrink-0">
          <BarChart3 size={12} strokeWidth={1.75} />
          Top {senders.length}
        </div>
      </div>

      <div className="flex flex-col gap-2 px-4 pb-4 flex-1">
        {senders.map((s, i) => {
          const TopicIcon = (s.dominantTopic && TOPIC_ICON[s.dominantTopic]) || FileText;
          return (
            <div
              key={s.code}
              className={`rounded-lg border border-line px-3 py-2.5 ${i === 0 ? "bg-amber-100/30" : "bg-surface-1"}`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-5 shrink-0 flex items-center justify-center">
                  {RANK_BADGE[i] ? (
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-semibold ${RANK_BADGE[i]}`}
                    >
                      {i + 1}
                    </span>
                  ) : (
                    <span className="text-[12px] font-medium text-ink-500">{i + 1}</span>
                  )}
                </div>

                <div className="w-8 h-8 rounded-full bg-teal-700 text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                  {s.code.length > 5 ? s.code.slice(0, 4) : s.code}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-ink-900 truncate">
                    {s.code} <span className="font-normal text-ink-500 truncate">— {s.fullName}</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="tabular text-[13.5px] font-semibold text-ink-900 leading-tight">{s.count}</p>
                  <p className="text-[10.5px] text-ink-500 leading-tight">{s.pct}%</p>
                </div>
              </div>

              <div className="mt-1.5 ml-[46px] h-1.5 rounded-full bg-surface-0 overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-700"
                  style={{ width: `${(s.count / maxCount) * 100}%` }}
                />
              </div>

              <div className="mt-2 ml-[46px] flex items-center justify-between gap-2">
                {s.dominantTopic ? (
                  <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-700 text-[11px] font-medium rounded px-2 py-1 min-w-0">
                    <TopicIcon size={11} strokeWidth={1.75} className="shrink-0" />
                    <span className="truncate">{s.dominantTopic}</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-ink-500">—</span>
                )}

                <div className="flex items-center gap-2.5 shrink-0 text-[11px] tabular">
                  <span className="flex items-center gap-1 text-[#3F6B4C]" title="Done">
                    <CheckCircle2 size={12} strokeWidth={1.75} />
                    {s.done}
                  </span>
                  <span className="flex items-center gap-1 text-amber-600" title="In progress">
                    <Clock size={12} strokeWidth={1.75} />
                    {s.inProgress}
                  </span>
                  <span className="flex items-center gap-1 text-brick-600" title="Disposed">
                    <Trash2 size={12} strokeWidth={1.75} />
                    {s.disposed}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between bg-teal-100/40 border-t border-line px-4 py-2 gap-2">
        <div className="flex items-center gap-1.5 text-[11px] text-ink-700 min-w-0">
          <Info size={12} strokeWidth={1.75} className="text-teal-700 shrink-0" />
          <span className="truncate">Data berdasarkan volume permintaan yang masuk pada periode berjalan.</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-ink-500 shrink-0">
          <Calendar size={12} strokeWidth={1.75} />
          {periodLabel}
        </div>
      </div>
    </div>
  );
}
