import type { ResearchSeed, WebsiteIntake } from "../models";
import {
  crawlAndExtractIntake,
  extractIntakeFromCrawl,
} from "../providers/firecrawl";
import type { CrawlResult } from "../providers/types";
import { updateResearchSession } from "../store/research-store";

export interface IntakeResult {
  crawl: CrawlResult;
  intake: WebsiteIntake;
}

/**
 * Website crawl intake: Firecrawl (or mock) → structured product/features/
 * audience/use cases/positioning used as the discovery seed.
 */
export async function runWebsiteIntake(
  seed: Pick<ResearchSeed, "website" | "brandName" | "topic">,
  options?: { persist?: boolean },
): Promise<IntakeResult> {
  const { crawl, intake } = await crawlAndExtractIntake(seed.website, {
    brandName: seed.brandName,
    topic: seed.topic,
  });

  // Prefer user topic when provided; keep crawl positioning as fallback context.
  const merged: WebsiteIntake = {
    ...intake,
    product: seed.brandName?.trim() || intake.product,
    positioning: seed.topic?.trim() || intake.positioning,
  };

  if (options?.persist !== false) {
    await updateResearchSession((current) => ({
      ...current,
      intake: merged,
      seed: {
        website: seed.website || merged.url,
        brandName: seed.brandName || merged.product,
        topic: seed.topic || merged.positioning,
      },
      sources: {
        ...current.sources,
        crawl: merged.source,
      },
    }));
  }

  return { crawl, intake: merged };
}

export function summarizeIntake(intake: WebsiteIntake): WebsiteIntake {
  return {
    url: intake.url,
    title: intake.title,
    product: intake.product,
    positioning: intake.positioning,
    features: intake.features,
    audience: intake.audience,
    useCases: intake.useCases,
    competitorsHint: intake.competitorsHint,
    source: intake.source,
    extractedAt: intake.extractedAt,
  };
}

export { extractIntakeFromCrawl };
