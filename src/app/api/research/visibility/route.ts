import { NextResponse } from "next/server";
import { runVisibilityTracking } from "@/lib/pipelines/visibility";
import { getProviderStatus } from "@/lib/providers";
import { readResearchSession } from "@/lib/store/research-store";


export async function POST() {
  const session = await readResearchSession();
  const visibility = await runVisibilityTracking({
    brand: session.brand,
    prompts: session.prompts,
    persist: true,
  });
  const next = await readResearchSession();

  return NextResponse.json({
    ok: true,
    visibility,
    session: next,
    status: getProviderStatus(),
  });
}

export async function GET() {
  const session = await readResearchSession();
  return NextResponse.json({
    mentions: session.mentions,
    citations: session.citations,
    sovHistory: session.sovHistory,
    rankingHistory: session.rankingHistory,
    sentiment: session.sentiment,
    trendSeries: session.trendSeries,
    source: session.sources.visibility,
  });
}
