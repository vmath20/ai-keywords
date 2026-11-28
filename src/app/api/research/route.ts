import { NextResponse } from "next/server";
import { getProviderStatus } from "@/lib/providers";
import { readResearchSession } from "@/lib/store/research-store";


export async function GET() {
  const session = await readResearchSession();
  return NextResponse.json({
    session,
    status: getProviderStatus(),
  });
}
