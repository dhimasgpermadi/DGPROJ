export type RequestStatus =
  | "received"
  | "disposed"
  | "in_progress"
  | "done"
  | "on_hold";

export interface DataRequest {
  id: string;
  memoNumber: string;
  sender: string | null;
  subject: string | null;
  requestDate: string | null; // YYYY-MM-DD
  type: string | null; // Ad-Hoc, Rutin Setiap Bulan, K/L, Audit KAP, Audit BPK
  category: string | null; // KAPU, KANWIL, KACAB, Eksternal, DEWAS
  difficulty: string | null; // Major, Minor
  frequency: string | null; // Sekali, Bulanan
  slaDays: number | null;
  memoDeadline: string | null;
  dispositionDate: string | null;
  dispositionTarget: string | null;
  picTeknis: string[];
  picLiaison: string | null;
  startDate: string | null;
  endDate: string | null;
  daysToClose: number | null;
  status: RequestStatus;
  progressNote: string | null;
  tempTableName: string | null;
  tempTableCreatedAt: string | null;
  tempTableDeleteAt: string | null;
  quarter: number | null;
  flagging: string | null;
}

export interface DataRequestsResponse {
  requests: DataRequest[];
  source: "sheets" | "sample";
  syncedAt: string;
}

export interface RegionQuality {
  code: string;
  name: string;
  igiScore: number | null;
  duplicationScore: number | null;
  pkbuCompletenessScore: number | null;
  activeCompletenessScore: number | null;
  inactiveCompletenessScore: number | null;
  totalScore: number | null;
  processedDate: string | null;
}

export interface NikValidity {
  code: string;
  name: string;
  totalWorkers: number | null;
  invalidPct: number | null; // fraction, e.g. 0.0219 = 2.19%
  deltaVsLastMonth: number | null; // signed fraction, null if not reported
  processedDate: string | null;
}

export interface DataQualityResponse {
  igi: RegionQuality[];
  igiTotal: RegionQuality | null;
  tkBaru: NikValidity[];
  tkBaruTotal: NikValidity | null;
  tkAktif: NikValidity[];
  tkAktifTotal: NikValidity | null;
  processedDate: string | null;
  source: "sheets" | "sample";
  syncedAt: string;
}
