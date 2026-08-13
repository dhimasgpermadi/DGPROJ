import fs from "fs";
import path from "path";

// A rolling 2-slot history: "today" and "yesterday" only — nothing older is kept.
// Whenever a snapshot is recorded on a new calendar date, the previous "today"
// becomes "yesterday" and is overwritten the next day after that. This is what
// powers "vs yesterday" deltas on the Home page without needing a database.

export interface RequestsMetrics {
  total: number;
  inProgress: number;
  onHold: number;
  disposed: number;
  done: number;
  overdue: number;
  slaPct: number | null; // % of SLA-trackable requests currently not overdue
}

export interface RegionSnapshot {
  code: string;
  name: string;
  igiScore: number | null;
  duplicationScore: number | null;
  pkbuCompletenessScore: number | null;
  activeCompletenessScore: number | null;
  inactiveCompletenessScore: number | null;
}

export interface QualityMetrics {
  avgIgi: number;
  regions: RegionSnapshot[];
}

interface DaySnapshot {
  date: string; // YYYY-MM-DD
  requests?: RequestsMetrics;
  quality?: QualityMetrics;
}

interface HistoryStore {
  today: DaySnapshot | null;
  yesterday: DaySnapshot | null;
}

const STORE_PATH = path.join(process.cwd(), "data", "history-snapshot.json");

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function readStore(): HistoryStore {
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    return JSON.parse(raw) as HistoryStore;
  } catch {
    return { today: null, yesterday: null };
  }
}

function writeStore(store: HistoryStore) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

// If the stored "today" is actually from a previous date, roll it into
// "yesterday" (discarding whatever was there before).
function rollIfNewDay(store: HistoryStore): HistoryStore {
  const date = todayDateStr();
  if (store.today && store.today.date !== date) {
    return { today: null, yesterday: store.today };
  }
  return store;
}

function recordMetric(update: (day: DaySnapshot) => DaySnapshot) {
  try {
    const date = todayDateStr();
    const rolled = rollIfNewDay(readStore());
    const base: DaySnapshot = rolled.today?.date === date ? rolled.today : { date };
    const next: HistoryStore = { ...rolled, today: update(base) };
    writeStore(next);
  } catch (err) {
    console.warn("[history-snapshot] Failed to record snapshot:", (err as Error).message);
  }
}

export function recordRequestsSnapshot(requests: RequestsMetrics) {
  recordMetric((day) => ({ ...day, requests }));
}

export function recordQualitySnapshot(quality: QualityMetrics) {
  recordMetric((day) => ({ ...day, quality }));
}

export function getYesterdaySnapshot(): { requests?: RequestsMetrics; quality?: QualityMetrics } | null {
  const rolled = rollIfNewDay(readStore());
  return rolled.yesterday ?? null;
}
