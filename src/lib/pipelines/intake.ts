import type { ResearchSeed, WebsiteIntake } from "../models";
import {
  crawlWebsite,
  extractIntakeFromCrawl,
} from "../providers/firecrawl";
import { activeLlm, structureIntakeWithLlm } from "../providers/openai";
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
  const crawl = await crawlWebsite(seed.website);
  const hints = { brandName: seed.brandName, topic: seed.topic };
  const intake =
    crawl.source === "firecrawl" && activeLlm()
      ? await structureIntakeWithLlm(crawl, hints)
      : extractIntakeFromCrawl(crawl, hints);

  const userTopic = seed.topic?.trim();
  const merged: WebsiteIntake = {
    ...intake,
    product: seed.brandName?.trim() || intake.product,
    positioning: intake.positioning,
    categoryKeyword:
      userTopic && userTopic.length <= 80
        ? userTopic
        : intake.categoryKeyword || userTopic,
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
    categoryKeyword: intake.categoryKeyword,
    source: intake.source,
    extractedAt: intake.extractedAt,
  };
}

export { extractIntakeFromCrawl };
