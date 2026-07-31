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
