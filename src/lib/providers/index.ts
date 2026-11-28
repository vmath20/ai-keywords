import {
  enrichWithDataForSeo,
  fetchLlmMentions,
  fetchVisibilityBundle,
  hasDataForSeoCredentials,
} from "./dataforseo";
import {
  crawlAndExtractIntake,
  crawlWebsite,
  extractIntakeFromCrawl,
  hasFirecrawlCredentials,
} from "./firecrawl";
import {
  activeLlm,
  clusterPrompts,
  discoverPromptsWithLlm,
  extractBrandWithLlm,
  generateOpportunityBriefs,
  hasAnthropicKey,
  hasOpenAiCredentials,
  hasOpenAiKey,
  hasOpenRouterCredentials,
} from "./openai";
import type {
  DiscoverPromptsInput,
  ExtractBrandInput,
  ProviderAdapters,
} from "./types";
import type { ProviderStatus } from "../models";

export function getProviderStatus(): ProviderStatus {
  const dataforseo = hasDataForSeoCredentials();
  const openrouter = hasOpenRouterCredentials();
  const openai = hasOpenAiKey();
  const anthropic = hasAnthropicKey();
  const firecrawl = hasFirecrawlCredentials();
  const llm = openrouter || openai || anthropic;

  return {
    dataforseo,
    openrouter,
    openai,
    anthropic,
    firecrawl,
    usingMocks: !(dataforseo && llm && firecrawl),
  };
}

export function createProviders(): ProviderAdapters {
  return {
    status: getProviderStatus(),
    crawlWebsite,
    async extractBrand(input: ExtractBrandInput) {
      const { brand } = await extractBrandWithLlm(input);
      return brand;
    },
    async discoverPrompts(input: DiscoverPromptsInput) {
      const { prompts } = await discoverPromptsWithLlm(input);
      return clusterPrompts(prompts, input.brand.topic);
    },
    async enrichPrompts({ prompts, topic }) {
      const { prompts: enriched } = await enrichWithDataForSeo(
        prompts,
        topic,
      );
      return enriched;
    },
  };
}

export {
  activeLlm,
  clusterPrompts,
  crawlAndExtractIntake,
  crawlWebsite,
  discoverPromptsWithLlm,
  enrichWithDataForSeo,
  extractBrandWithLlm,
  extractIntakeFromCrawl,
  fetchLlmMentions,
  fetchVisibilityBundle,
  generateOpportunityBriefs,
  hasAnthropicKey,
  hasDataForSeoCredentials,
  hasFirecrawlCredentials,
  hasOpenAiCredentials,
  hasOpenAiKey,
  hasOpenRouterCredentials,
};
