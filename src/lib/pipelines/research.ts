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
  const opportunities = await buildOpportunities({
    brand: discovery.brand,
    prompts: discovery.prompts,
    mentions: visibility.mentions,
  });

  const session: ResearchSession = {
    id: `session_${Date.now().toString(36)}`,
    updatedAt: new Date().toISOString(),
    brand: discovery.brand,
    prompts: opportunities.prompts,
    mentions: visibility.mentions,
    citations: visibility.citations,
    opportunities: opportunities.opportunities,
    sovHistory: visibility.sovHistory,
    rankingHistory: visibility.rankingHistory,
    sentiment: visibility.sentiment,
    trendSeries: visibility.trendSeries,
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

export function researchProviderSnapshot() {
  return getProviderStatus();
}
