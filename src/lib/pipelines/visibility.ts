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
  observedPrompts: Prompt[];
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
    observedPrompts: bundle.observedPrompts,
  };

  if (input.persist !== false) {
    await updateResearchSession((current) => {
      const seen = new Set(current.prompts.map((prompt) => prompt.text.toLowerCase()));
      const novel = result.observedPrompts.filter((prompt) => {
        const key = prompt.text.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return {
        ...current,
        prompts: [...novel, ...current.prompts],
        mentions: result.mentions,
        citations: result.citations,
        sovHistory: result.sovHistory,
        rankingHistory: result.rankingHistory,
        sentiment: result.sentiment,
        trendSeries: result.trendSeries.length
          ? result.trendSeries
          : current.trendSeries,
        notes: result.note
          ? [...(current.notes ?? []), result.note]
          : current.notes,
        sources: {
          ...current.sources,
          visibility: result.source,
        },
      };
    });
  }

  return result;
}
