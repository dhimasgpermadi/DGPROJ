import { fetchSheetRanges } from "@/lib/google-sheets";
import { parseIgiTable, parseNikTable } from "@/lib/parse-data-quality";
import { DataQualityResponse } from "@/lib/types";
import sampleData from "@/data/sample-data-quality.json";

// Fixed cell ranges within the "IGI 2026" tab. The tab is hand-maintained and
// stacks three separate report tables vertically, so we pin the exact block
// each table lives in rather than trying to infer layout at read time.
const TAB = "IGI 2026";
const RANGES = {
  igi: `${TAB}!A4:R16`,
  tkBaru: `${TAB}!A18:J30`,
  tkAktif: `${TAB}!A38:L50`,
};

export async function getDataQuality(): Promise<DataQualityResponse> {
  try {
    const { GOOGLE_DQ_SHEET_ID } = process.env;
    if (!GOOGLE_DQ_SHEET_ID) {
      throw new Error("Missing GOOGLE_DQ_SHEET_ID in .env.local — see README for setup");
    }

    const [igiRows, tkBaruRows, tkAktifRows] = await fetchSheetRanges(GOOGLE_DQ_SHEET_ID, [
      RANGES.igi,
      RANGES.tkBaru,
      RANGES.tkAktif,
    ]);

    const igi = parseIgiTable(igiRows);
    const tkBaru = parseNikTable(tkBaruRows);
    const tkAktif = parseNikTable(tkAktifRows);

    return {
      igi: igi.data,
      igiTotal: igi.total,
      tkBaru: tkBaru.data,
      tkBaruTotal: tkBaru.total,
      tkAktif: tkAktif.data,
      tkAktifTotal: tkAktif.total,
      processedDate: igi.data[0]?.processedDate ?? null,
      source: "sheets",
      syncedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("[data-quality] Falling back to sample data:", (err as Error).message);
    return {
      ...(sampleData as Omit<DataQualityResponse, "source" | "syncedAt">),
      source: "sample",
      syncedAt: new Date().toISOString(),
    };
  }
}
