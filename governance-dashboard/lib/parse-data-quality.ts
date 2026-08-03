import { NikValidity, RegionQuality } from "@/lib/types";

function num(v: unknown): number | null {
  if (v === undefined || v === null || v === "") return null;
  const n = parseFloat(String(v).replace(/,/g, ""));
  return Number.isNaN(n) ? null : n;
}

function pct(v: unknown): number | null {
  if (v === undefined || v === null || v === "") return null;
  const s = String(v).trim();
  if (!s.endsWith("%")) return num(s);
  const n = parseFloat(s.slice(0, -1).replace(/,/g, ""));
  return Number.isNaN(n) ? null : n / 100;
}

function delta(v: unknown): number | null {
  if (v === undefined || v === null || v === "") return null;
  const s = String(v).trim();
  const sign = s.startsWith("▼") ? -1 : 1;
  const n = parseFloat(s.replace(/[▲▼%]/g, "").trim());
  return Number.isNaN(n) ? null : (n / 100) * sign;
}

function str(v: unknown): string | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

function findCol(header: unknown[], match: (label: string) => boolean): number {
  return header.findIndex((h) => match(String(h ?? "").trim()));
}

/** Parses a fixed header+data+total block (e.g. "IGI 2026"!A4:R16) into region quality scores. */
export function parseIgiTable(rows: unknown[][]): {
  data: RegionQuality[];
  total: RegionQuality | null;
} {
  if (rows.length < 2) return { data: [], total: null };
  const header = rows[0];
  const dataRows = rows.slice(1, -1);
  const totalRow = rows[rows.length - 1];

  const cIgi = findCol(header, (s) => s === "Nilai IGI");
  const cDup = findCol(header, (s) => s === "Nilai Duplikasi Non Aktif");
  const cPkbu = findCol(header, (s) => s === "Nilai Kelengkapan PKBU");
  const cActive = findCol(header, (s) => s === "Nilai Kelengkapan TK Aktif");
  const cInactive = findCol(header, (s) => s === "Nilai Kelengkapan TK Non Aktif");
  const cTotal = findCol(header, (s) => s === "Total Nilai");
  const cDate = findCol(header, (s) => s === "TGL_PROSES");

  const toRegion = (r: unknown[]): RegionQuality => ({
    code: str(r[1]) ?? "",
    name: str(r[2]) ?? "",
    igiScore: num(r[cIgi]),
    duplicationScore: num(r[cDup]),
    pkbuCompletenessScore: num(r[cPkbu]),
    activeCompletenessScore: num(r[cActive]),
    inactiveCompletenessScore: num(r[cInactive]),
    totalScore: num(r[cTotal]),
    processedDate: cDate >= 0 ? str(r[cDate]) : null,
  });

  return {
    data: dataRows.map(toRegion),
    total: totalRow ? toRegion(totalRow) : null,
  };
}

/** Parses a fixed header+data+total NIK-validity block (TK Baru or TK Aktif monitors). */
export function parseNikTable(rows: unknown[][]): {
  data: NikValidity[];
  total: NikValidity | null;
} {
  if (rows.length < 2) return { data: [], total: null };
  const header = rows[0];
  const dataRows = rows.slice(1, -1);
  const totalRow = rows[rows.length - 1];

  const cTotalWorkers = findCol(header, (s) => s.startsWith("TOTAL TK"));
  const cPct = findCol(header, (s) => s.startsWith("TOTAL %"));
  const cDelta = findCol(header, (s) => s.startsWith("Komparasi"));
  const cDate = findCol(header, (s) => s === "TGL_PROSES");

  const toEntry = (r: unknown[]): NikValidity => ({
    code: str(r[1]) ?? "",
    name: str(r[2]) ?? "",
    totalWorkers: num(r[cTotalWorkers]),
    invalidPct: pct(r[cPct]),
    deltaVsLastMonth: delta(r[cDelta]),
    processedDate: cDate >= 0 ? str(r[cDate]) : null,
  });

  return {
    data: dataRows.map(toEntry),
    total: totalRow ? toEntry(totalRow) : null,
  };
}
