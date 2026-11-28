import { filterPromptsByQuery } from "./mock-data";
import type {
  Brand,
  Citation,
  Mention,
  Opportunity,
  Prompt,
  ProviderStatus,
  RankingPoint,
  ResearchSession,
  SentimentBreakdown,
  SovPoint,
  TrendSeriesPoint,
} from "./models";
import { runFullResearch } from "./pipelines/research";
import { getProviderStatus } from "./providers";
import { readResearchSession } from "./store/research-store";

export async function getResearchSession(): Promise<ResearchSession> {
  return readResearchSession();
}

export async function getBrand(): Promise<Brand> {
  return (await readResearchSession()).brand;
}

export async function getPrompts(query?: string): Promise<Prompt[]> {
  const session = await readResearchSession();
  return filterPromptsByQuery(session.prompts, query ?? "");
}

export async function getClusters(): Promise<string[]> {
  const prompts = (await readResearchSession()).prompts;
  return Array.from(new Set(prompts.map((p) => p.cluster))).sort();
}

export async function getMentions(): Promise<Mention[]> {
  return (await readResearchSession()).mentions;
}

export async function getCitations(): Promise<Citation[]> {
  return (await readResearchSession()).citations;
}

export async function getOpportunities(): Promise<Opportunity[]> {
  return (await readResearchSession()).opportunities;
}

export async function getSovHistory(): Promise<SovPoint[]> {
  return (await readResearchSession()).sovHistory;
}

export async function getRankingHistory(): Promise<RankingPoint[]> {
  return (await readResearchSession()).rankingHistory;
}

export async function getSentiment(): Promise<SentimentBreakdown[]> {
  return (await readResearchSession()).sentiment;
}

export async function getTrendSeries(): Promise<TrendSeriesPoint[]> {
  return (await readResearchSession()).trendSeries;
}

export async function getDashboardSummary() {
  const session = await readResearchSession();
  const mentions = session.mentions.filter(
    (m) => m.brandName === session.brand.name,
  );
  const cited = session.citations.filter((c) => c.brandLinked).length;
  const latestSov = session.sovHistory[session.sovHistory.length - 1];

  return {
    promptCount: session.prompts.length,
    avgOpportunity: session.prompts.length
      ? Math.round(
          session.prompts.reduce((sum, p) => sum + p.opportunity, 0) /
            session.prompts.length,
        )
      : 0,
    brandMentions: mentions.filter((m) => m.mentioned).length,
    shareOfVoice: latestSov?.brand ?? 0,
    brandCitations: cited,
    opportunityCount: session.opportunities.length,
    sources: session.sources,
    notes: session.notes ?? [],
    updatedAt: session.updatedAt,
  };
}

export async function runOnboarding(input: {
  website: string;
  brandName: string;
  topic: string;
  intake?: import("./models").WebsiteIntake | null;
}) {
  const session = await runFullResearch(
    {
      website: input.website,
      brandName: input.brandName,
      topic: input.topic,
    },
    { intake: input.intake },
  );

  return {
    brand: session.brand,
    prompts: session.prompts,
    crawlSource: session.sources.crawl,
    intake: session.intake ?? null,
    status: getProviderStatus(),
    session,
  };
}

export function getStatus(): ProviderStatus {
  return getProviderStatus();
}

export { getProviderStatus };
