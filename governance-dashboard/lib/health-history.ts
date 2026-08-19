import fs from "fs";
import path from "path";

// An append-only, real-data-only monthly history of the Governance Health
// score. Never backfilled — a month only gets an entry once this app has
// actually computed a live score during that month. The trend chart on the
// Dashboard will start sparse (just the current month) and genuinely grow
// over time, same rolling-forward philosophy as history-snapshot.ts.

export interface MonthEntry {
  month: string; // YYYY-MM
  score: number;
  requestVolume: number;
}

const STORE_PATH = path.join(process.cwd(), "data", "health-history.json");
const MAX_MONTHS = 12;

function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

function readStore(): MonthEntry[] {
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    return JSON.parse(raw) as MonthEntry[];
  } catch {
    return [];
  }
}

function writeStore(entries: MonthEntry[]) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(entries, null, 2));
}

/** Records/overwrites this calendar month's score with the latest real computation. */
export function recordMonthlyHealth(score: number, requestVolume: number) {
  try {
    const month = currentMonthKey();
    const entries = readStore();
    const idx = entries.findIndex((e) => e.month === month);
    if (idx >= 0) entries[idx] = { month, score, requestVolume };
    else entries.push({ month, score, requestVolume });
    entries.sort((a, b) => a.month.localeCompare(b.month));
    writeStore(entries.slice(-MAX_MONTHS));
  } catch (err) {
    console.warn("[health-history] Failed to record:", (err as Error).message);
  }
}

export function getMonthlyHealthHistory(): MonthEntry[] {
  return readStore();
}

/** The most recent real score from a month before the current one, if any exists yet. */
export function getPreviousMonthScore(): number | null {
  const month = currentMonthKey();
  const prior = readStore().filter((e) => e.month < month);
  return prior.length > 0 ? prior[prior.length - 1].score : null;
}
