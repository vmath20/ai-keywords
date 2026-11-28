import type {
  Brand,
  LlmSource,
  Prompt,
  ResearchSeed,
  TrendSeriesPoint,
  WebsiteIntake,
} from "../models";
import { filterPromptsByQuery } from "../mock-data";
import { enrichWithDataForSeo } from "../providers/dataforseo";
import {
  clusterPrompts,
  discoverPromptsWithLlm,
  extractBrandWithLlm,
} from "../providers/openai";
import { updateResearchSession } from "../store/research-store";
import { runWebsiteIntake } from "./intake";

export interface DiscoveryResult {
  brand: Brand;
  prompts: Prompt[];
  clusters: string[];
  intake: WebsiteIntake;
  crawlSource: "firecrawl" | "mock";
  discoverySource: LlmSource;
  enrichmentSource: "dataforseo" | "mock";
  trendSeries: TrendSeriesPoint[];
  notes: string[];
}

/**
 * Seed from topic/brand/URL → website intake → LLM prompts → cluster → enrich.
 * Crawl intake is the grounded seed for brand + prompt discovery (not a dead-end).
 */
export async function runPromptDiscovery(
  seed: ResearchSeed,
  options?: {
    persist?: boolean;
    limit?: number;
    /** Skip crawl if intake was already produced (e.g. onboarding preview). */
    intake?: WebsiteIntake | null;
  },
): Promise<DiscoveryResult> {
  const notes: string[] = [];

  const intake =
    options?.intake ??
    (await runWebsiteIntake(seed, { persist: false })).intake;

  if (intake.source === "mock") {
    notes.push("Crawl used mock intake.");
  }

  const groundedSeed: ResearchSeed = {
    website: seed.website || intake.url,
    brandName: seed.brandName || intake.product,
    topic: seed.topic || intake.categoryKeyword || intake.positioning,
  };

  const { brand, source: brandSource } = await extractBrandWithLlm({
    website: groundedSeed.website,
    brandName: groundedSeed.brandName,
    topic: groundedSeed.topic,
    intake,
  });

  if (brandSource === "mock") {
    notes.push("Brand extraction used crawl/heuristic positioning.");
  }

  const discoverySeed = [
    groundedSeed.topic,
    intake.features.slice(0, 2).join(", "),
    intake.useCases.slice(0, 2).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  const { prompts: discovered, source: discoverySource } =
    await discoverPromptsWithLlm({
      brand,
      seed: discoverySeed,
      limit: options?.limit ?? 12,
      intake,
    });

  if (discoverySource === "mock") {
    notes.push("Prompt discovery used mock generation grounded in crawl intake.");
  }

  const clustered = clusterPrompts(discovered, brand.topic);
  const {
    prompts: enriched,
    source: enrichmentSource,
    note: enrichNote,
    trendSeries,
  } = await enrichWithDataForSeo(
    clustered,
    brand.categoryKeyword || brand.topic,
  );

  if (enrichNote) notes.push(enrichNote);

  const result: DiscoveryResult = {
    brand,
    prompts: enriched,
    clusters: Array.from(new Set(enriched.map((p) => p.cluster))).sort(),
    intake,
    crawlSource: intake.source,
    discoverySource,
    enrichmentSource,
    trendSeries,
    notes,
  };

  if (options?.persist !== false) {
    await updateResearchSession((current) => ({
      ...current,
      brand: result.brand,
      prompts: result.prompts,
      intake: result.intake,
      seed: groundedSeed,
      sources: {
        ...current.sources,
        crawl: result.crawlSource,
        discovery: result.discoverySource,
        enrichment: result.enrichmentSource,
      },
    }));
  }

  return result;
}

export async function searchPromptsInSession(
  query: string,
  prompts: Prompt[],
): Promise<Prompt[]> {
  return filterPromptsByQuery(prompts, query);
}
