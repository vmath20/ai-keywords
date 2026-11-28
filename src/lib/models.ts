export type Intent =
  | "informational"
  | "commercial"
  | "transactional"
  | "navigational"
  | "comparison";

export type TrendDirection = "rising" | "stable" | "declining";

export type ContentFormat = "blog" | "comparison" | "faq" | "landing";

export type Sentiment = "positive" | "neutral" | "negative";

export interface Brand {
  id: string;
  name: string;
  website: string;
  topic: string;
  /** Short phrase used to look up AI Overview questions. */
  categoryKeyword?: string;
  positioning: string;
  competitors: string[];
  createdAt: string;
}

export interface Prompt {
  id: string;
  text: string;
  /** Short keyword sent to AI search volume. Falls back to the prompt text. */
  keyword?: string;
  demand: number;
  trend: TrendDirection;
  trendDelta: number;
  difficulty: number;
  intent: Intent;
  opportunity: number;
  cluster: string;
  engines: string[];
}

export interface Mention {
  id: string;
  brandId: string;
  brandName: string;
  promptId: string;
  promptText: string;
  engine: string;
  position: number | null;
  mentioned: boolean;
  sentiment: Sentiment;
  snippet: string;
  capturedAt: string;
}

export interface Citation {
  id: string;
  url: string;
  domain: string;
  title: string;
  promptId: string;
  promptText: string;
  engine: string;
  brandLinked: boolean;
  mentions: number;
  authority: number;
}

export interface Opportunity {
  id: string;
  title: string;
  format: ContentFormat;
  promptIds: string[];
  cluster: string;
  opportunityScore: number;
  gapReason: string;
  brief: ContentBrief;
}

export interface ContentBrief {
  headline: string;
  angle: string;
  targetAudience: string;
  outline: string[];
  mustMention: string[];
  competitorWins: string[];
  cta: string;
}

export interface SovPoint {
  date: string;
  brand: number;
  competitors: Record<string, number>;
}

export interface RankingPoint {
  date: string;
  brand: number;
  competitors: Record<string, number>;
}

export interface SentimentBreakdown {
  brand: string;
  positive: number;
  neutral: number;
  negative: number;
}

export interface TrendSeriesPoint {
  date: string;
  demand: number;
  visibility: number;
  citations: number;
}

export type LlmSource = "openrouter" | "openai" | "anthropic" | "mock";

export interface ProviderStatus {
  dataforseo: boolean;
  openrouter: boolean;
  openai: boolean;
  anthropic: boolean;
  firecrawl: boolean;
  usingMocks: boolean;
}

export interface PipelineSources {
  crawl: "firecrawl" | "mock";
  discovery: LlmSource;
  enrichment: "dataforseo" | "mock";
  visibility: "dataforseo" | "mock";
  opportunities: LlmSource | "heuristic";
}

export interface ResearchSeed {
  website: string;
  brandName: string;
  topic: string;
}

/** Structured website intake extracted from a Firecrawl (or mock) page. */
export interface WebsiteIntake {
  url: string;
  title: string;
  product: string;
  features: string[];
  audience: string[];
  useCases: string[];
  positioning: string;
  competitorsHint: string[];
  /** 2–6 word category used for AI Overview lookup. */
  categoryKeyword?: string;
  source: "firecrawl" | "mock";
  extractedAt: string;
}

export interface ResearchSession {
  id: string;
  updatedAt: string;
  brand: Brand;
  prompts: Prompt[];
  mentions: Mention[];
  citations: Citation[];
  opportunities: Opportunity[];
  sovHistory: SovPoint[];
  rankingHistory: RankingPoint[];
  sentiment: SentimentBreakdown[];
  trendSeries: TrendSeriesPoint[];
  seed: ResearchSeed;
  intake?: WebsiteIntake | null;
  sources: PipelineSources;
  /** Provider notes from the last run. Empty when nothing failed or was skipped. */
  notes?: string[];
}
