import { NextResponse } from "next/server";
import { runFullResearch } from "@/lib/pipelines/research";
import { runPromptDiscovery } from "@/lib/pipelines/discovery";
import { getProviderStatus } from "@/lib/providers";
import { readResearchSession } from "@/lib/store/research-store";


export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    website?: string;
    brandName?: string;
    topic?: string;
    full?: boolean;
    limit?: number;
  };

  const current = await readResearchSession();
  const seed = {
    website: body.website?.trim() || current.seed.website,
    brandName: body.brandName?.trim() || current.seed.brandName,
    topic: body.topic?.trim() || current.seed.topic,
  };

  const reuseIntake =
    current.intake &&
    current.intake.url.replace(/\/$/, "") === seed.website.replace(/\/$/, "")
      ? current.intake
      : null;

  if (body.full) {
    const session = await runFullResearch(seed, { intake: reuseIntake });
    return NextResponse.json({
      ok: true,
      mode: "full",
      session,
      status: getProviderStatus(),
    });
  }

  const discovery = await runPromptDiscovery(seed, {
    persist: true,
    limit: body.limit ?? 12,
    intake: reuseIntake,
  });

  const session = await readResearchSession();
  return NextResponse.json({
    ok: true,
    mode: "discovery",
    discovery,
    session,
    status: getProviderStatus(),
  });
}
