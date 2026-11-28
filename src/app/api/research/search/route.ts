import { NextResponse } from "next/server";
import { searchPromptsInSession } from "@/lib/pipelines/discovery";
import { discoverPromptsWithLlm, clusterPrompts } from "@/lib/providers/openai";
import { enrichWithDataForSeo } from "@/lib/providers/dataforseo";
import { readResearchSession, updateResearchSession } from "@/lib/store/research-store";


/**
 * NL search against the research session.
 * Optional `expand: true` discovers additional prompts from the query via LLM/mock.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    query?: string;
    expand?: boolean;
  };

  const query = body.query?.trim() ?? "";
  const session = await readResearchSession();
  let prompts = await searchPromptsInSession(query, session.prompts);
  let expanded = false;

  if (body.expand && query) {
    const { prompts: discovered, source } = await discoverPromptsWithLlm({
      brand: session.brand,
      seed: query,
      limit: 8,
    });
    const clustered = clusterPrompts(discovered, session.brand.topic);
    const { prompts: enriched } = await enrichWithDataForSeo(
      clustered,
      session.brand.topic,
    );

    const existing = new Set(
      session.prompts.map((p) => p.text.toLowerCase()),
    );
    const novel = enriched.filter((p) => !existing.has(p.text.toLowerCase()));

    if (novel.length) {
      const merged = [...novel, ...session.prompts];
      await updateResearchSession({
        prompts: merged,
        sources: {
          ...session.sources,
          discovery: source,
        },
      });
      prompts = await searchPromptsInSession(query, merged);
      expanded = true;
    }
  }

  return NextResponse.json({
    ok: true,
    query,
    expanded,
    count: prompts.length,
    prompts,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const session = await readResearchSession();
  const prompts = await searchPromptsInSession(query, session.prompts);
  return NextResponse.json({
    ok: true,
    query,
    count: prompts.length,
    prompts,
  });
}
