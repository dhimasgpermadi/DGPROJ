# Data Governance Registry — Data Requests Dashboard

A read-only reporting dashboard on top of your existing Google Sheets tracker.
The sheet stays the single source of truth — you keep entering data in Sheets
exactly as before. This app just reads, cleans, and visualizes it.

Ships with a real, cleaned snapshot of your `2026` sheet (295 requests) as
sample data, so it runs and looks right before Google auth is wired up.

## 1. Install

```bash
npm install
```

## 2. Run with sample data (no setup needed)

```bash
npm run dev
```

Open http://localhost:3000 — you'll see the dashboard populated from
`data/sample-data.json`, with a "Sample data" indicator at the top.

## 3. Connect your live Google Sheet

**a) Google Cloud project + OAuth client**
1. https://console.cloud.google.com → new project → enable **Google Sheets API**
2. **OAuth consent screen**: User type "Internal" if available (restricts to
   your org), otherwise "External" + add yourself as a test user
3. **Credentials → Create Credentials → OAuth client ID** → type "Web application"
4. Add authorized redirect URI: `http://localhost:3000/api/auth/google/callback`
5. Copy the **Client ID** and **Client Secret**

**b) Fill in `.env.local`**

```bash
cp .env.example .env.local
```

Fill in `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_SHEET_ID`
(the long ID in your sheet's URL). Leave `GOOGLE_REFRESH_TOKEN` blank for now.

**c) One-time authorization**

```bash
npm run dev
```

Visit http://localhost:3000/api/auth/google in your browser, sign in with
the Google account that has access to the sheet, and approve read-only
access. You'll land on a page showing a `GOOGLE_REFRESH_TOKEN` value —
copy that into `.env.local`, then restart `npm run dev`.

The dashboard now reads live from your sheet. The header will show
"Live from Google Sheets" instead of "Sample data", and the Refresh
button pulls the latest rows on demand (also auto-revalidates every 5 min).

## Project structure

```
app/
  page.tsx                     server component, fetches data, renders dashboard
  api/data-requests/route.ts   JSON endpoint used by the Refresh button
  api/auth/google/             one-time OAuth setup routes
lib/
  google-sheets.ts             OAuth client + Sheets API read
  parse-data-requests.ts       raw rows → cleaned DataRequest[] (edit here if
                                columns in the sheet are renamed)
  get-data-requests.ts         shared fetch-or-fallback-to-sample logic
  category-colors.ts           the color mapping used for category "tabs"
components/                    all UI
data/sample-data.json          cleaned snapshot of your real 2026 sheet
```

## If you rename columns in the sheet

Update the `COLUMNS` map at the top of `lib/parse-data-requests.ts` — it's
the only place column names are referenced.

## Notes

- Only the `2026` tab is read — `2021`, `2022`, and helper sheets are ignored.
- Rows with no `Perihal` (subject) are treated as spacer rows and skipped,
  matching how the sheet is actually used.
- `Status Disposisi` is intentionally not read — it was a single constant
  value across all rows and isn't used by the dashboard.
