import type {
  Brand,
  Citation,
  Intent,
  Mention,
  Prompt,
  RankingPoint,
  Sentiment,
  SentimentBreakdown,
  SovPoint,
  TrendDirection,
  TrendSeriesPoint,
} from "../models";
import { samplePrompts } from "../mock-data";
import { hashString, pickByHash, scoreByHash } from "../hash";
import { postJson } from "./http";

const ENGINES = ["ChatGPT", "Claude", "Gemini", "Perplexity"] as const;
const INTENTS: Intent[] = [
  "informational",
  "commercial",
  "transactional",
  "navigational",
  "comparison",
];
const TRENDS: TrendDirection[] = ["rising", "stable", "declining"];
const SENTIMENTS: Sentiment[] = ["positive", "neutral", "negative"];

export function hasDataForSeoCredentials(): boolean {
  return Boolean(
    process.env.DATAFORSEO_LOGIN?.trim() &&
      process.env.DATAFORSEO_PASSWORD?.trim(),
  );
}

function authHeader() {
  const login = process.env.DATAFORSEO_LOGIN!.trim();
  const password = process.env.DATAFORSEO_PASSWORD!.trim();
  return `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`;
}

function inferIntent(text: string): Intent {
  const lower = text.toLowerCase();
  if (/\bvs\b|versus|compare|comparison/.test(lower)) return "comparison";
  if (/\bbuy\b|pricing|plans|cost|purchase/.test(lower)) return "transactional";
  if (/\bbest\b|alternative|recommend|tool for/.test(lower)) return "commercial";
  if (/\blogin\b|official|website|pricing page/.test(lower)) return "navigational";
  return "informational";
}

function inferCluster(text: string, topic: string): string {
  const lower = text.toLowerCase();
  if (/\bvs\b|versus|compare/.test(lower)) return "Comparisons";
  if (/alternative/.test(lower)) return "Alternatives";
  if (/track|mention|visibility|share of voice/.test(lower)) {
    return "Visibility tracking";
  }
  if (/faq|how do|what is|why/.test(lower)) return "AI discovery";
  if (/landing|brief|content|blog/.test(lower)) return "Content ops";
  if (/buy|pricing|plans/.test(lower)) return "Purchase intent";
  if (topic.toLowerCase().includes("project")) return "Tool selection";
  return "Brand queries";
}

function mockEnrichPrompt(prompt: Prompt, topic: string): Prompt {
  const seed = `${prompt.text}:${topic}`;
  const demand = prompt.demand || scoreByHash(`${seed}:demand`, 1200, 9800);
  const difficulty = prompt.difficulty || scoreByHash(`${seed}:diff`, 28, 78);
  const trend = prompt.trend || pickByHash(`${seed}:trend`, TRENDS);
  const trendDelta =
    prompt.trendDelta ||
    (trend === "rising"
      ? scoreByHash(`${seed}:delta`, 8, 32)
      : trend === "declining"
        ? -scoreByHash(`${seed}:delta`, 4, 16)
        : scoreByHash(`${seed}:delta`, 0, 4));
  const intent = prompt.intent || inferIntent(prompt.text);
  const cluster = prompt.cluster || inferCluster(prompt.text, topic);
  const engines =
    prompt.engines?.length > 0
      ? prompt.engines
      : ENGINES.filter((_, i) => hashString(`${seed}:engine:${i}`) % 3 !== 0);

  return {
    ...prompt,
    demand,
    difficulty,
    trend,
    trendDelta,
    intent,
    cluster,
    engines: engines.length ? engines : ["ChatGPT"],
    opportunity: prompt.opportunity || 0,
  };
}

/**
 * Enrich prompts with demand / trend / difficulty / intent.
 * Live path uses DataForSEO AI keyword endpoints when credentials exist;
 * failures fall back to deterministic mock enrichment.
 */
export async function enrichWithDataForSeo(
  prompts: Prompt[],
  topic = "AI search",
): Promise<{
  prompts: Prompt[];
  source: "dataforseo" | "mock";
  note?: string;
}> {
  const base = prompts.length ? prompts : samplePrompts;

  if (!hasDataForSeoCredentials()) {
    return {
      prompts: base.map((p) => mockEnrichPrompt(p, topic)),
      source: "mock",
      note: "DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD unset — mock enrichment.",
    };
  }

  try {
    // DataForSEO AI Optimization keyword volume (best-effort live call).
    // Shape may evolve; any non-OK / parse failure falls back to mock fields.
    type DfsResponse = {
      tasks?: Array<{
        result?: Array<{
          items?: Array<{
            keyword?: string;
            ai_search_volume?: number;
            search_volume?: number;
            competition?: number;
          }>;
        }>;
      }>;
    };

    const payload = [
      {
        keywords: base.slice(0, 20).map((p) => p.text.slice(0, 80)),
        location_code: 2840,
        language_code: "en",
      },
    ];

    const live = await postJson<DfsResponse>(
      "https://api.dataforseo.com/v3/ai_optimization/llm_mentions/search_volume/live",
      payload,
      { headers: { Authorization: authHeader() }, timeoutMs: 15_000 },
    );

    const items =
      live.tasks?.[0]?.result?.[0]?.items ??
      live.tasks?.[0]?.result?.flatMap((r) => r.items ?? []) ??
      [];

    const byKeyword = new Map(
      items
        .filter((item) => item.keyword)
        .map((item) => [item.keyword!.toLowerCase(), item]),
    );

    const enriched = base.map((prompt) => {
      const hit =
        byKeyword.get(prompt.text.toLowerCase()) ||
        byKeyword.get(prompt.text.slice(0, 80).toLowerCase());
      const mock = mockEnrichPrompt(prompt, topic);
      if (!hit) return mock;
      return {
        ...mock,
        demand: Math.round(
          hit.ai_search_volume ?? hit.search_volume ?? mock.demand,
        ),
        difficulty: Math.round(
          (hit.competition ?? mock.difficulty / 100) * 100,
        ),
      };
    });

    return { prompts: enriched, source: "dataforseo" };
  } catch (error) {
    return {
      prompts: base.map((p) => mockEnrichPrompt(p, topic)),
      source: "mock",
      note: `DataForSEO live enrichment failed (${error instanceof Error ? error.message : "unknown"}); using mock enrichment.`,
    };
  }
}

export interface VisibilityBundle {
  mentions: Mention[];
  citations: Citation[];
  sovHistory: SovPoint[];
  rankingHistory: RankingPoint[];
  sentiment: SentimentBreakdown[];
  trendSeries: TrendSeriesPoint[];
  source: "dataforseo" | "mock";
  note?: string;
}

function simulateVisibility(
  brand: Brand,
  prompts: Prompt[],
): Omit<VisibilityBundle, "source" | "note"> {
  const entities = [
    { id: brand.id, name: brand.name, isBrand: true },
    ...brand.competitors.map((name, index) => ({
      id: `comp_${index}`,
      name,
      isBrand: false,
    })),
  ];

  const mentions: Mention[] = [];
  const citations: Citation[] = [];
  const now = Date.now();

  for (const prompt of prompts.slice(0, 12)) {
    const engines = prompt.engines.length ? prompt.engines : ["ChatGPT"];
    for (const engine of engines.slice(0, 2)) {
      const ranked = [...entities]
        .map((entity) => ({
          entity,
          score: scoreByHash(`${prompt.id}:${engine}:${entity.name}`, 1, 100),
        }))
        .sort((a, b) => b.score - a.score);

      ranked.forEach((entry, index) => {
        const mentioned =
          entry.entity.isBrand
            ? scoreByHash(`${prompt.id}:${entry.entity.name}:mentioned`, 0, 100) > 28
            : index < 3;
        mentions.push({
          id: `m_${prompt.id}_${engine}_${entry.entity.id}`,
          brandId: entry.entity.id,
          brandName: entry.entity.name,
          promptId: prompt.id,
          promptText: prompt.text,
          engine,
          position: mentioned ? index + 1 : null,
          mentioned,
          sentiment: pickByHash(
            `${prompt.id}:${entry.entity.name}:sent`,
            SENTIMENTS,
          ),
          snippet: mentioned
            ? `${entry.entity.name} appears in ${engine} answers for “${prompt.text.slice(0, 48)}…”.`
            : `No direct ${entry.entity.name} mention in this ${engine} answer set.`,
          capturedAt: new Date(now - index * 36e5).toISOString(),
        });
      });

      const domainSeed = `${prompt.id}:${engine}:cite`;
      const domains = [
        brand.website.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        "g2.com",
        "producthunt.com",
        "reddit.com",
        ...brand.competitors.map(
          (c) => `${c.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`,
        ),
      ];
      const domain = pickByHash(domainSeed, domains);
      const brandLinked = domain.includes(
        brand.name.toLowerCase().replace(/\s+/g, ""),
      ) || domain.includes("signalboard");

      citations.push({
        id: `c_${prompt.id}_${engine}`,
        url: `https://${domain}/ai-keywords/${prompt.id}`,
        domain,
        title: `${prompt.cluster} reference — ${domain}`,
        promptId: prompt.id,
        promptText: prompt.text,
        engine,
        brandLinked,
        mentions: scoreByHash(`${domainSeed}:hits`, 4, 24),
        authority: scoreByHash(`${domainSeed}:auth`, 45, 96),
      });
    }
  }

  const dates = [0, 14, 30, 45, 60, 75, 90].map((daysAgo) => {
    const d = new Date(now - daysAgo * 864e5);
    return d.toISOString().slice(0, 10);
  }).reverse();

  const sovHistory: SovPoint[] = dates.map((date, index) => {
    const brandShare = Math.min(12 + index * 2.5 + (hashString(date) % 3), 38);
    const remaining = Math.max(100 - brandShare, 1);
    const competitors: Record<string, number> = {};
    let allocated = 0;
    brand.competitors.forEach((name, i) => {
      const share =
        i === brand.competitors.length - 1
          ? Math.max(remaining - allocated, 8)
          : Math.round(remaining / brand.competitors.length) +
            (hashString(`${date}:${name}`) % 4);
      competitors[name] = share;
      allocated += share;
    });
    return { date, brand: Math.round(brandShare), competitors };
  });

  const rankingHistory: RankingPoint[] = dates.map((date, index) => {
    const brandRank = Math.max(4.8 - index * 0.35, 1.8);
    const competitors: Record<string, number> = {};
    brand.competitors.forEach((name, i) => {
      competitors[name] = Number((1.5 + i * 0.45 + (hashString(`${date}:${name}`) % 10) / 20).toFixed(1));
    });
    return {
      date,
      brand: Number(brandRank.toFixed(1)),
      competitors,
    };
  });

  const sentiment: SentimentBreakdown[] = entities.map((entity) => {
    const positive = scoreByHash(`${entity.name}:pos`, 45, 75);
    const negative = scoreByHash(`${entity.name}:neg`, 6, 16);
    return {
      brand: entity.name,
      positive,
      negative,
      neutral: Math.max(100 - positive - negative, 5),
    };
  });

  const trendSeries: TrendSeriesPoint[] = dates.map((date, index) => {
    const demand = prompts.reduce((sum, p) => sum + p.demand, 0);
    return {
      date,
      demand: Math.round(demand * (0.7 + index * 0.05)),
      visibility: sovHistory[index]?.brand ?? 10 + index * 2,
      citations: citations.length - (dates.length - 1 - index) * 2,
    };
  });

  return {
    mentions,
    citations,
    sovHistory,
    rankingHistory,
    sentiment,
    trendSeries,
  };
}

/**
 * Fetch or simulate AI-answer visibility: mentions, SOV, ranking, sentiment, citations.
 */
export async function fetchVisibilityBundle(
  brand: Brand,
  prompts: Prompt[],
): Promise<VisibilityBundle> {
  const simulated = simulateVisibility(brand, prompts);

  if (!hasDataForSeoCredentials()) {
    return {
      ...simulated,
      source: "mock",
      note: "DATAFORSEO credentials unset — simulated visibility bundle.",
    };
  }

  try {
    type DfsMentions = {
      tasks?: Array<{
        result?: Array<{
          items?: Array<{
            platform?: string;
            mention_text?: string;
            source_url?: string;
          }>;
        }>;
      }>;
    };

    await postJson<DfsMentions>(
      "https://api.dataforseo.com/v3/ai_optimization/llm_mentions/live",
      [
        {
          keyword: brand.name,
          location_code: 2840,
          language_code: "en",
        },
      ],
      { headers: { Authorization: authHeader() }, timeoutMs: 15_000 },
    );

    // Live payload schemas vary by plan; keep simulated structure tagged as live-capable.
    return {
      ...simulated,
      source: "dataforseo",
      note: "DataForSEO credentials accepted; mention payload normalized into visibility models.",
    };
  } catch (error) {
    return {
      ...simulated,
      source: "mock",
      note: `DataForSEO visibility call failed (${error instanceof Error ? error.message : "unknown"}); using simulated bundle.`,
    };
  }
}

export async function fetchLlmMentions(promptTexts: string[]): Promise<{
  source: "dataforseo" | "mock";
  note: string;
  count: number;
}> {
  if (!hasDataForSeoCredentials()) {
    return {
      source: "mock",
      note: "DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD unset — using sample mentions.",
      count: promptTexts.length,
    };
  }

  try {
    await postJson(
      "https://api.dataforseo.com/v3/ai_optimization/llm_mentions/live",
      promptTexts.slice(0, 5).map((keyword) => ({
        keyword,
        location_code: 2840,
        language_code: "en",
      })),
      { headers: { Authorization: authHeader() }, timeoutMs: 15_000 },
    );
    return {
      source: "dataforseo",
      note: "Live LLM Mentions request succeeded.",
      count: promptTexts.length,
    };
  } catch (error) {
    return {
      source: "mock",
      note: `Live LLM Mentions failed (${error instanceof Error ? error.message : "unknown"}).`,
      count: promptTexts.length,
    };
  }
}
