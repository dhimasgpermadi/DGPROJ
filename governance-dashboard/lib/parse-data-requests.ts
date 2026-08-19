import { DataRequest, RequestStatus } from "./types";

/**
 * Column names as they appear in the "2026" sheet.
 * If the sheet's headers change, update this map only.
 */
const COLUMNS = {
  memoNumber: "Nomor Memo/Surat",
  sender: "Pengirim",
  requestDate: "Tanggal Permintaan",
  subject: "Perihal",
  type: "Jenis Permintaan",
  category: "Kategori Permintaan Data",
  difficulty: "Tingkat Kesulitan",
  frequency: "Frekuensi Permintaan",
  slaDays: "Hari SLA (Hari)",
  memoDeadline: "Deadline di Memo",
  dispositionDate: "Tanggal Disposisi",
  dispositionTarget: "Tujuan Disposisi",
  picTeknis: "PIC Teknis",
  picLiaison: "PIC Liaison",
  startDate: "Tanggal Mulai",
  endDate: "Tanggal Selesai",
  progress: "Progress",
  progressNote: "CATATAN/PROGRESS",
  tempTableName: "Nama Table Tmp",
  tempTableCreatedAt: "Tanggal Create Table Tmp",
  tempTableDeleteAt: "Tgl Hapus Table Tmp",
  quarter: "TW",
  flagging: "FLAGGING",
} as const;

function cleanStr(v: unknown): string | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s.length ? s : null;
}

function cleanNum(v: unknown): number | null {
  const s = cleanStr(v);
  if (s === null) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

/** Parses common date formats found in the sheet (D/M/YYYY, YYYY-MM-DD, or Sheets serial). */
function parseDate(v: unknown): string | null {
  const s = cleanStr(v);
  if (s === null) return null;

  // Google Sheets API can return date-formatted cells as strings like "5/1/2026"
  // for 5 January 2026 — the sheet's locale is D/M/YYYY, not US M/D/YYYY.
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, d, m, y] = slashMatch;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  const isoMatch = s.match(/^\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return s.slice(0, 10);

  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

function mapStatus(progress: string | null, dispositionDate: string | null): RequestStatus {
  if (progress) {
    const p = progress.toLowerCase();
    if (p.includes("done")) return "done";
    if (p.includes("hold")) return "on_hold";
    if (p.includes("progress")) return "in_progress";
  }
  if (dispositionDate) return "disposed";
  return "received";
}

function daysBetween(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const a = new Date(start).getTime();
  const b = new Date(end).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

/**
 * Takes raw Sheets values (row[0] = header row) and returns normalized,
 * cleaned DataRequest records. Rows with no subject are treated as
 * spacer/formatting rows and dropped, matching how the sheet is actually used.
 */
export function parseDataRequestRows(rawRows: unknown[][]): DataRequest[] {
  if (!rawRows.length) return [];
  const header = rawRows[0].map((h) => String(h ?? "").trim());
  const colIndex = (name: string) => header.indexOf(name);

  const idx = Object.fromEntries(
    Object.entries(COLUMNS).map(([key, colName]) => [key, colIndex(colName)])
  ) as Record<keyof typeof COLUMNS, number>;

  const records: DataRequest[] = [];

  for (let r = 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    const subject = cleanStr(row[idx.subject]);
    if (!subject) continue; // skip blank/formatting rows

    const dispositionDate = parseDate(row[idx.dispositionDate]);
    const progress = cleanStr(row[idx.progress]);
    const picTeknisRaw = cleanStr(row[idx.picTeknis]);
    const startDate = parseDate(row[idx.startDate]);
    const endDate = parseDate(row[idx.endDate]);

    records.push({
      id: `req-${r}`,
      memoNumber: cleanStr(row[idx.memoNumber]) ?? `(no memo #)-${r}`,
      sender: cleanStr(row[idx.sender]),
      subject,
      requestDate: parseDate(row[idx.requestDate]),
      type: cleanStr(row[idx.type]),
      category: cleanStr(row[idx.category]),
      difficulty: cleanStr(row[idx.difficulty]),
      frequency: cleanStr(row[idx.frequency]),
      slaDays: cleanNum(row[idx.slaDays]),
      memoDeadline: parseDate(row[idx.memoDeadline]),
      dispositionDate,
      dispositionTarget: cleanStr(row[idx.dispositionTarget]),
      picTeknis: picTeknisRaw ? picTeknisRaw.split(",").map((s) => s.trim()) : [],
      picLiaison: cleanStr(row[idx.picLiaison]),
      startDate,
      endDate,
      daysToClose: daysBetween(startDate, endDate),
      status: mapStatus(progress, dispositionDate),
      progressNote: cleanStr(row[idx.progressNote]),
      tempTableName: cleanStr(row[idx.tempTableName]),
      tempTableCreatedAt: parseDate(row[idx.tempTableCreatedAt]),
      tempTableDeleteAt: parseDate(row[idx.tempTableDeleteAt]),
      quarter: cleanNum(row[idx.quarter]),
      flagging: cleanStr(row[idx.flagging]),
    });
  }

  return records;
}
