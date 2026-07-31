import { NextResponse } from "next/server";
import { getDataRequests } from "@/lib/get-data-requests";

// Revalidate at most this often; avoids hitting the Sheets API on every request.
export const revalidate = 300; // 5 minutes

export async function GET() {
  const body = await getDataRequests();
  return NextResponse.json(body);
}
