import type { WebsiteIntake } from "../models";
import { postJson } from "./http";
import type { CrawlResult } from "./types";

export function hasFirecrawlCredentials(): boolean {
  return Boolean(process.env.FIRECRAWL_API_KEY?.trim());
}

function hostnameLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] || "signalboard.example";
  }
}

function mockCrawl(url: string): CrawlResult {
  const normalized = url.trim() || "https://signalboard.example";
  const host = hostnameLabel(normalized);
  const brandGuess =
    host.split(".")[0]?.replace(/[-_]/g, " ") || "Signalboard";
  const product =
    brandGuess.charAt(0).toUpperCase() + brandGuess.slice(1);

  return {
    url: normalized,
    title: `${product} — AI keyword research for modern brands`,
    markdown: [
      `# ${product}`,
      "",
      `${product} helps product and marketing teams discover the prompts people ask AI engines,`,
      "measure brand share of voice, and turn gaps into content briefs.",
      "",
      "## Product",
      `AI-search keyword research and visibility platform for B2B SaaS (${product}).`,
      "",
      "## Features",
      "- Prompt discovery across ChatGPT, Claude, Gemini, and Perplexity",
      "- Brand and competitor share-of-voice tracking",
      "- Citation analysis for AI answers",
      "- Opportunity scoring with content briefs",
      "",
      "## Audience",
      "- Growth marketers",
      "- SEO teams",
      "- Product marketing managers",
      "",
      "## Use cases",
      "- Map AI-search prompts for a category",
      "- Track whether AI engines recommend your brand",
      "- Generate comparison and FAQ content briefs",
      "",
      "## Positioning",
      "AI-search keyword research and visibility measurement for B2B SaaS teams that want to win recommendations, not just monitor mentions.",
      "",
      "## Competitors",
      "- Notion AI",
      "- Asana Intelligence",
      "- Monday.com AI",
      "- ClickUp Brain",
    ].join("\n"),
    source: "mock",
    note: "FIRECRAWL_API_KEY unset — using structured mock crawl.",
  };
}

function sectionBullets(markdown: string, heading: string): string[] {
  const pattern = new RegExp(
    `##\\s*${heading}\\s*\\n([\\s\\S]*?)(?=\\n##\\s|$)`,
    "i",
  );
  const match = markdown.match(pattern);
  if (!match?.[1]) return [];
  return match[1]
    .split("\n")
    .map((line) => line.replace(/^[-*]\s+/, "").trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
}

function firstParagraph(markdown: string): string {
  const lines = markdown
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !l.startsWith("#") && !l.startsWith("##"));
  return lines[0] ?? "";
}

/**
 * Heuristic extraction of product/features/audience/use cases/positioning
 * from crawled markdown. Used for mock and as fallback when LLM is unset.
 */
export function extractIntakeFromCrawl(
  crawl: CrawlResult,
  hints?: { brandName?: string; topic?: string },
): WebsiteIntake {
  const productSection = sectionBullets(crawl.markdown, "Product");
  const features = sectionBullets(crawl.markdown, "Features").slice(0, 8);
  const audience = sectionBullets(crawl.markdown, "Audience").slice(0, 6);
  const useCases = sectionBullets(crawl.markdown, "Use cases").slice(0, 6);
  const positioningLines = sectionBullets(crawl.markdown, "Positioning");
  const competitorsHint = sectionBullets(crawl.markdown, "Competitors").slice(
    0,
    6,
  );

  const product =
    hints?.brandName?.trim() ||
    productSection[0]?.split(" for ")[0] ||
    crawl.title.split("—")[0]?.trim() ||
    hostnameLabel(crawl.url);

  const positioning =
    positioningLines[0] ||
    hints?.topic?.trim() ||
    firstParagraph(crawl.markdown) ||
    `${product} for AI-search keyword research`;

  return {
    url: crawl.url,
    title: crawl.title,
    product,
    features:
      features.length > 0
        ? features
        : [
            "Prompt discovery",
            "Visibility tracking",
            "Citation analysis",
            "Content opportunity briefs",
          ],
    audience:
      audience.length > 0
        ? audience
        : ["Growth marketers", "SEO teams", "Product marketers"],
    useCases:
      useCases.length > 0
        ? useCases
        : [
            "Discover AI-search prompts",
            "Track brand recommendations",
            "Prioritize content briefs",
          ],
    positioning,
    competitorsHint:
      competitorsHint.length > 0
        ? competitorsHint
        : ["Notion AI", "Asana Intelligence", "Monday.com AI"],
    source: crawl.source,
    extractedAt: new Date().toISOString(),
  };
}

/**
 * Firecrawl adapter for website intake.
 * Returns a mock crawl payload when FIRECRAWL_API_KEY is unset or the live call fails.
 */
export async function crawlWebsite(url: string): Promise<CrawlResult> {
  const normalized = url.trim() || "https://signalboard.example";

  if (!hasFirecrawlCredentials()) {
    return mockCrawl(normalized);
  }

  try {
    type FirecrawlResponse = {
      success?: boolean;
      data?: {
        markdown?: string;
        metadata?: {
          title?: string;
          description?: string;
          sourceURL?: string;
        };
      };
    };

    const live = await postJson<FirecrawlResponse>(
      "https://api.firecrawl.dev/v1/scrape",
      {
        url: normalized,
        formats: ["markdown"],
        onlyMainContent: true,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY!.trim()}`,
        },
        timeoutMs: 25_000,
      },
    );

    const markdown =
      live.data?.markdown ||
      [
        `# ${live.data?.metadata?.title || "Crawled page"}`,
        "",
        live.data?.metadata?.description || `Crawled ${normalized}`,
      ].join("\n");

    return {
      url: live.data?.metadata?.sourceURL || normalized,
      title: live.data?.metadata?.title || "Crawled page",
      markdown,
      source: "firecrawl",
    };
  } catch (error) {
    const fallback = mockCrawl(normalized);
    return {
      ...fallback,
      title: fallback.title,
      note: `Live Firecrawl scrape failed (${error instanceof Error ? error.message : "unknown"}); using mock intake.`,
      markdown: `${fallback.markdown}\n\n_Live Firecrawl scrape failed; using mock intake._`,
    };
  }
}

/** Crawl + structured intake in one call (mock-first). */
export async function crawlAndExtractIntake(
  url: string,
  hints?: { brandName?: string; topic?: string },
): Promise<{ crawl: CrawlResult; intake: WebsiteIntake }> {
  const crawl = await crawlWebsite(url);
  const intake = extractIntakeFromCrawl(crawl, hints);
  return { crawl, intake };
}
