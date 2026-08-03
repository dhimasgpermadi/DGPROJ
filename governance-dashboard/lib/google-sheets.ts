import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

export function getOAuthClient(): OAuth2Client {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    throw new Error(
      "Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI in .env.local"
    );
  }
  return new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI
  );
}

/** Builds the one-time consent URL. Visit /api/auth/google to be redirected here. */
export function getAuthUrl(): string {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // ensures a refresh_token is returned even on repeat auth
    scope: SCOPES,
  });
}

function getSheetsClient() {
  const { GOOGLE_REFRESH_TOKEN } = process.env;
  if (!GOOGLE_REFRESH_TOKEN) {
    throw new Error("Missing GOOGLE_REFRESH_TOKEN in .env.local — see README for setup");
  }
  const client = getOAuthClient();
  client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });
  return google.sheets({ version: "v4", auth: client });
}

/** Reads the configured sheet/range and returns raw row values (header row first). */
export async function fetchSheetValues(): Promise<unknown[][]> {
  const { GOOGLE_SHEET_ID, GOOGLE_SHEET_RANGE } = process.env;

  if (!GOOGLE_SHEET_ID) {
    throw new Error("Missing GOOGLE_SHEET_ID in .env.local — see README for setup");
  }

  const sheets = getSheetsClient();
  const range = GOOGLE_SHEET_RANGE || "2026";

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: GOOGLE_SHEET_ID,
    range,
  });

  return (res.data.values as unknown[][]) ?? [];
}

/** Reads several ranges (optionally from another spreadsheet) in a single batch call. */
export async function fetchSheetRanges(
  spreadsheetId: string,
  ranges: string[]
): Promise<unknown[][][]> {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.batchGet({ spreadsheetId, ranges });
  return (res.data.valueRanges ?? []).map((vr) => (vr.values as unknown[][]) ?? []);
}
