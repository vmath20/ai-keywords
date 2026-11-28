import type { ResearchSeed, ResearchSession, WebsiteIntake } from "../models";
import { getProviderStatus } from "../providers";
import { writeResearchSession } from "../store/research-store";
import { runPromptDiscovery } from "./discovery";
import { buildOpportunities } from "./opportunities";
import { runVisibilityTracking } from "./visibility";

/**
 * End-to-end MVP research run:
 * website intake → discovery → visibility → opportunity scoring/briefs → persist.
 */
export async function runFullResearch(
  seed: ResearchSeed,
  options?: { intake?: WebsiteIntake | null },
): Promise<ResearchSession> {
  const discovery = await runPromptDiscovery(seed, {
    persist: false,
    intake: options?.intake,
  });
  const visibility = await runVisibilityTracking({
    brand: discovery.brand,
    prompts: discovery.prompts,
    persist: false,
  });
  const prompts = mergeObservedPrompts(
    discovery.prompts,
    visibility.observedPrompts,
  );
  const opportunities = await buildOpportunities({
    brand: discovery.brand,
    prompts,
    mentions: visibility.mentions,
  });

  const session: ResearchSession = {
    id: `session_${Date.now().toString(36)}`,
    updatedAt: new Date().toISOString(),
    brand: discovery.brand,
    prompts: opportunities.prompts,
    notes: [...discovery.notes, visibility.note].filter(
      (note): note is string => Boolean(note),
    ),
    mentions: visibility.mentions,
    citations: visibility.citations,
    opportunities: opportunities.opportunities,
    sovHistory: visibility.sovHistory,
    rankingHistory: visibility.rankingHistory,
    sentiment: visibility.sentiment,
    trendSeries: discovery.trendSeries.length
      ? stampLatestSnapshot(discovery.trendSeries, visibility)
      : visibility.trendSeries,
    seed: {
      website: seed.website || discovery.intake.url,
      brandName: seed.brandName || discovery.brand.name,
      topic: seed.topic || discovery.brand.topic,
    },
    intake: discovery.intake,
    sources: {
      crawl: discovery.crawlSource,
      discovery: discovery.discoverySource,
      enrichment: discovery.enrichmentSource,
      visibility: visibility.source,
      opportunities: opportunities.source,
    },
  };

  return writeResearchSession(session);
}

export async function runOpportunitiesOnly(): Promise<ResearchSession> {
  const { readResearchSession } = await import("../store/research-store");
  const current = await readResearchSession();
  const scored = await buildOpportunities({
    brand: current.brand,
    prompts: current.prompts,
    mentions: current.mentions,
  });

  return writeResearchSession({
    ...current,
    prompts: scored.prompts,
    opportunities: scored.opportunities,
    sources: {
      ...current.sources,
      opportunities: scored.source,
    },
  });
}

function mergeObservedPrompts(
  generated: import("../models").Prompt[],
  observed: import("../models").Prompt[],
) {
  const seen = new Set(generated.map((prompt) => prompt.text.toLowerCase()));
  const novel = observed.filter((prompt) => {
    const key = prompt.text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...novel, ...generated];
}

function stampLatestSnapshot(
  series: import("../models").TrendSeriesPoint[],
  visibility: {
    sovHistory: import("../models").SovPoint[];
    citations: import("../models").Citation[];
  },
) {
  if (!series.length) return series;
  const latestShare = visibility.sovHistory.at(-1)?.brand ?? 0;
  return series.map((point, index) =>
    index === series.length - 1
      ? {
          ...point,
          visibility: latestShare,
          citations: visibility.citations.length,
        }
      : point,
  );
}

export function researchProviderSnapshot() {
  return getProviderStatus();
}
