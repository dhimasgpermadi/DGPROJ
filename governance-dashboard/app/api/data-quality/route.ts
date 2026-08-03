import { NextResponse } from "next/server";
import { getDataQuality } from "@/lib/get-data-quality";

// Revalidate at most this often; avoids hitting the Sheets API on every request.
export const revalidate = 300; // 5 minutes

export async function GET() {
  const body = await getDataQuality();
  return NextResponse.json(body);
}
