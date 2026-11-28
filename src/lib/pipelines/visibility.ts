import type {
  Brand,
  Citation,
  Mention,
  Prompt,
  RankingPoint,
  SentimentBreakdown,
  SovPoint,
  TrendSeriesPoint,
} from "../models";
import { fetchVisibilityBundle } from "../providers/dataforseo";
import { updateResearchSession } from "../store/research-store";

export interface VisibilityResult {
  mentions: Mention[];
  citations: Citation[];
  sovHistory: SovPoint[];
  rankingHistory: RankingPoint[];
  sentiment: SentimentBreakdown[];
  trendSeries: TrendSeriesPoint[];
  source: "dataforseo" | "mock";
  note?: string;
}

/**
 * Fetch/simulate AI answers → mentions, position, SOV, sentiment, citations.
 */
export async function runVisibilityTracking(input: {
  brand: Brand;
  prompts: Prompt[];
  persist?: boolean;
}): Promise<VisibilityResult> {
  const bundle = await fetchVisibilityBundle(input.brand, input.prompts);

  const result: VisibilityResult = {
    mentions: bundle.mentions,
    citations: bundle.citations,
    sovHistory: bundle.sovHistory,
    rankingHistory: bundle.rankingHistory,
    sentiment: bundle.sentiment,
    trendSeries: bundle.trendSeries,
    source: bundle.source,
    note: bundle.note,
  };

  if (input.persist !== false) {
    await updateResearchSession((current) => ({
      ...current,
      mentions: result.mentions,
      citations: result.citations,
      sovHistory: result.sovHistory,
      rankingHistory: result.rankingHistory,
      sentiment: result.sentiment,
      trendSeries: result.trendSeries,
      sources: {
        ...current.sources,
        visibility: result.source,
      },
    }));
  }

  return result;
}
