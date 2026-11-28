import { NextResponse } from "next/server";
import { searchPromptsInSession } from "@/lib/pipelines/discovery";
import { readResearchSession } from "@/lib/store/research-store";


export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const session = await readResearchSession();
  const prompts = await searchPromptsInSession(query, session.prompts);
  const clusters = Array.from(
    new Set(session.prompts.map((p) => p.cluster)),
  ).sort();

  return NextResponse.json({
    ok: true,
    query,
    prompts,
    clusters,
    brand: session.brand,
    sources: session.sources,
    updatedAt: session.updatedAt,
  });
}
