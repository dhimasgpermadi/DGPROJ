import { NextRequest, NextResponse } from "next/server";
import { getOAuthClient } from "@/lib/google-sheets";

// After you approve access, Google redirects here with a one-time code.
// We exchange it for a refresh token and show it once so you can copy it
// into .env.local as GOOGLE_REFRESH_TOKEN. Nothing is stored automatically —
// this route is only meant to be used during setup.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Missing ?code from Google" }, { status: 400 });
  }

  try {
    const client = getOAuthClient();
    const { tokens } = await client.getToken(code);

    if (!tokens.refresh_token) {
      return new NextResponse(
        `<pre>No refresh token returned. This usually means you've authorized this app
before. Go to https://myaccount.google.com/permissions, remove access for
this app, then visit /api/auth/google again.</pre>`,
        { headers: { "Content-Type": "text/html" } }
      );
    }

    return new NextResponse(
      `<html><body style="font-family: monospace; padding: 2rem; line-height: 1.6">
        <h2>Copy this into your .env.local, then restart the dev server:</h2>
        <pre style="background:#f0f0f0; padding: 1rem; border-radius: 8px">GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}</pre>
        <p>You only need to do this once. This page is not saved anywhere.</p>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
