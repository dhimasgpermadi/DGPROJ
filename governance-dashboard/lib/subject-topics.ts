import { DataRequest } from "@/lib/types";

// Keyword groups identifying what data topic a request's subject is about.
// Not mutually exclusive — one subject can touch multiple topics (e.g. a
// "Klaim JHT" request matches both "Klaim" and "JHT"), so counts don't sum
// to the total request count. Order doesn't matter; ranking is by count.
export const TOPIC_KEYWORDS: Record<string, string[]> = {
  "Kepesertaan": ["kepesertaan", "peserta"],
  "Tenaga Kerja / Pekerja": ["tenaga kerja", "pekerja"],
  "Laporan": ["laporan"],
  "Klaim": ["klaim"],
  "Keuangan": ["keuangan"],
  "Riset / Penelitian / Kajian": ["penelitian", "riset", "kajian"],
  "Audit (BPK/KAP)": ["audit"],
  "JHT": ["jht"],
  "Pemadanan / NIK": ["pemadanan", "padan", " nik "],
  "Profil Risiko / Aktuaria": ["profil risiko", "aktuaria", "risiko"],
  "BPU": [" bpu"],
  "Profil Perusahaan / PKBU": ["perusahaan", "pkbu"],
  "JKK": ["jkk"],
  "Iuran": ["iuran"],
  "JKM": ["jkm"],
  "JP": [" jp "],
  "Pengawasan / Dewan Pengawas": ["pengawasan", "dewan pengawas"],
  "BNBA": ["bnba"],
  "Verifikasi": ["verifikasi"],
  "JKP": ["jkp"],
};

export interface TopicCount {
  label: string;
  count: number;
  pct: number;
}

export function clusterRequestTopics(requests: DataRequest[]): TopicCount[] {
  const subjects = requests.map((r) => ` ${(r.subject ?? "").toLowerCase()} `);
  const total = requests.length;
  if (total === 0) return [];

  return Object.entries(TOPIC_KEYWORDS)
    .map(([label, keywords]) => {
      const count = subjects.filter((s) => keywords.some((kw) => s.includes(kw))).length;
      return { label, count, pct: Math.round((count / total) * 1000) / 10 };
    })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);
}
