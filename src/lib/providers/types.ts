import type { Brand, Prompt, ProviderStatus, WebsiteIntake } from "../models";

export interface ExtractBrandInput {
  website: string;
  brandName?: string;
  topic?: string;
  /** Crawl intake used to ground positioning / competitors. */
  intake?: WebsiteIntake | null;
}

export interface DiscoverPromptsInput {
  brand: Brand;
  seed?: string;
  limit?: number;
  /** Crawl intake expands prompt templates with features / use cases. */
  intake?: WebsiteIntake | null;
}

export interface EnrichPromptsInput {
  prompts: Prompt[];
  topic?: string;
}

export interface CrawlResult {
  url: string;
  title: string;
  markdown: string;
  source: "firecrawl" | "mock";
  note?: string;
}

export interface ProviderAdapters {
  status: ProviderStatus;
  crawlWebsite: (url: string) => Promise<CrawlResult>;
  extractBrand: (input: ExtractBrandInput) => Promise<Brand>;
  discoverPrompts: (input: DiscoverPromptsInput) => Promise<Prompt[]>;
  enrichPrompts: (input: EnrichPromptsInput) => Promise<Prompt[]>;
}
