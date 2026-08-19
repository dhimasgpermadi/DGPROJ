import { NextResponse } from "next/server";
import { getGovernanceDashboard } from "@/lib/get-governance-dashboard";

// Revalidate at most this often; avoids hitting the Sheets API on every request.
export const revalidate = 300; // 5 minutes

export async function GET() {
  const body = await getGovernanceDashboard();
  return NextResponse.json(body);
}
