import { NextResponse } from "next/server";
import { runOpportunitiesOnly } from "@/lib/pipelines/research";
import { getProviderStatus } from "@/lib/providers";
import { readResearchSession } from "@/lib/store/research-store";


export async function POST() {
  const session = await runOpportunitiesOnly();
  return NextResponse.json({
    ok: true,
    opportunities: session.opportunities,
    prompts: session.prompts,
    source: session.sources.opportunities,
    session,
    status: getProviderStatus(),
  });
}

export async function GET() {
  const session = await readResearchSession();
  return NextResponse.json({
    opportunities: session.opportunities,
    source: session.sources.opportunities,
  });
}
