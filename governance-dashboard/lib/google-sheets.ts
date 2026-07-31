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

/** Reads the configured sheet/range and returns raw row values (header row first). */
export async function fetchSheetValues(): Promise<unknown[][]> {
  const { GOOGLE_REFRESH_TOKEN, GOOGLE_SHEET_ID, GOOGLE_SHEET_RANGE } = process.env;

  if (!GOOGLE_REFRESH_TOKEN || !GOOGLE_SHEET_ID) {
    throw new Error(
      "Missing GOOGLE_REFRESH_TOKEN / GOOGLE_SHEET_ID in .env.local — see README for setup"
    );
  }

  const client = getOAuthClient();
  client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

  const sheets = google.sheets({ version: "v4", auth: client });
  const range = GOOGLE_SHEET_RANGE || "2026";

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: GOOGLE_SHEET_ID,
    range,
  });

  return (res.data.values as unknown[][]) ?? [];
}
