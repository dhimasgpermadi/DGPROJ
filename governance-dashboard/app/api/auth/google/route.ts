import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/google-sheets";

// Visit this route in your browser once, during setup, to authorize
// this app to read your Google Sheet with your own Google account.
export async function GET() {
  try {
    const url = getAuthUrl();
    return NextResponse.redirect(url);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
