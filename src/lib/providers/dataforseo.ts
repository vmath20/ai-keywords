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
import { ProviderHttpError, postJson } from "./http";

const ENGINES = ["ChatGPT", "Claude", "Gemini", "Perplexity"] as const;
const TRENDS: TrendDirection[] = ["rising", "stable", "declining"];
const SENTIMENTS: Sentiment[] = ["positive", "neutral", "negative"];

const VOLUME_URL =
  "https://api.dataforseo.com/v3/ai_optimization/ai_keyword_data/keywords_search_volume/live";
const MENTIONS_URL =
  "https://api.dataforseo.com/v3/ai_optimization/llm_mentions/search_mentions/live";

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

function inferCluster(text: string): string {
  const lower = text.toLowerCase();
  if (/\bvs\b|versus|compare/.test(lower)) return "Comparisons";
  if (/alternative/.test(lower)) return "Alternatives";
  if (/track|mention|visibility|share of voice/.test(lower)) {
    return "Visibility tracking";
  }
  if (/faq|how do|what is|why/.test(lower)) return "AI discovery";
  if (/landing|brief|content|blog/.test(lower)) return "Content ops";
  if (/buy|pricing|plans/.test(lower)) return "Purchase intent";
  return "Category questions";
}

export function toSearchKeyword(text: string): string {
  return text
    .replace(/[?!.]+/g, " ")
    .replace(
      /^(what is|what are|what's|how do i|how do|how to|how can|why do|why is|best|top)\s+/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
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
  const cluster = prompt.cluster || inferCluster(prompt.text);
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

interface MonthlyPoint {
  year: number;
  month: number;
  ai_search_volume?: number;
  search_volume?: number;
}

interface VolumeItem {
  keyword?: string;
  ai_search_volume?: number;
  ai_monthly_searches?: MonthlyPoint[];
}

interface DfsEnvelope<T> {
  status_code?: number;
  status_message?: string;
  tasks?: Array<{
    status_code?: number;
    status_message?: string;
    result?: T[] | null;
  }>;
}

function assertTask<T>(data: DfsEnvelope<T>, label: string): T {
  if (data.status_code && data.status_code !== 20000) {
    throw new ProviderHttpError(
      `${label}: ${data.status_message || data.status_code}`,
      data.status_code,
      data.status_message || "",
    );
  }
  const task = data.tasks?.[0];
  if (!task || task.status_code !== 20000) {
    throw new ProviderHttpError(
      `${label}: ${task?.status_message || "empty task"}`,
      task?.status_code || 0,
      task?.status_message || "",
    );
  }
  const result = task.result?.[0];
  if (!result) {
    throw new Error(`${label}: no result`);
  }
  return result;
}

function trendFromMonthly(series: MonthlyPoint[] | undefined): {
  trend: TrendDirection;
  trendDelta: number;
} {
  if (!series?.length) return { trend: "stable", trendDelta: 0 };
  const sorted = [...series].sort((a, b) => a.year - b.year || a.month - b.month);
  const volume = (point: MonthlyPoint) =>
    point.ai_search_volume ?? point.search_volume ?? 0;
  const latest = volume(sorted[sorted.length - 1]);
  const prior = volume(sorted[Math.max(0, sorted.length - 4)]);
  if (!prior) return { trend: "stable", trendDelta: 0 };
  const trendDelta = Math.round(((latest - prior) / prior) * 100);
  const trend: TrendDirection =
    trendDelta >= 8 ? "rising" : trendDelta <= -8 ? "declining" : "stable";
  return { trend, trendDelta };
}

function estimateDifficulty(volume: number): number {
  if (volume >= 20000) return 78;
  if (volume >= 5000) return 64;
  if (volume >= 1000) return 48;
  if (volume >= 100) return 32;
  return 18;
}

function monthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}-01`;
}

/**
 * Attach DataForSEO AI search volume and a real monthly demand series.
 * Difficulty is estimated from volume because this endpoint does not return it.
 * When credentials are missing, returns deterministic demo numbers.
 * When credentials exist and the call fails, demand stays unset and `note` explains why.
 */
export async function enrichWithDataForSeo(
  prompts: Prompt[],
  topic = "AI search",
): Promise<{
  prompts: Prompt[];
  trendSeries: TrendSeriesPoint[];
  source: "dataforseo" | "mock";
  note?: string;
}> {
  const base = prompts.length ? prompts : samplePrompts;

  if (!hasDataForSeoCredentials()) {
    return {
      prompts: base.map((p) => mockEnrichPrompt(p, topic)),
      trendSeries: [],
      source: "mock",
      note: "DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD unset — demo volume.",
    };
  }

  const keywords = Array.from(
    new Set(
      base
        .map((prompt) => toSearchKeyword(prompt.keyword || prompt.text))
        .filter((keyword) => keyword.length > 1),
    ),
  ).slice(0, 30);

  try {
    const live = await postJson<
      DfsEnvelope<{ items?: VolumeItem[] | null }>
    >(
      VOLUME_URL,
      [
        {
          keywords,
          location_code: 2840,
          language_name: "English",
        },
      ],
      { headers: { Authorization: authHeader() }, timeoutMs: 30_000 },
    );

    const result = assertTask(live, "AI search volume");
    const items = result.items ?? [];
    const byKeyword = new Map(
      items
        .filter((item) => item.keyword)
        .map((item) => [item.keyword!.toLowerCase(), item]),
    );

    const monthTotals = new Map<string, number>();

    const enriched = base.map((prompt) => {
      const keyword = toSearchKeyword(prompt.keyword || prompt.text).toLowerCase();
      const hit =
        byKeyword.get(keyword) ||
        byKeyword.get(prompt.text.toLowerCase()) ||
        items.find((item) =>
          keyword.includes((item.keyword || "").toLowerCase()),
        );
      const volume = Math.round(hit?.ai_search_volume ?? 0);
      const { trend, trendDelta } = trendFromMonthly(hit?.ai_monthly_searches);
      for (const point of hit?.ai_monthly_searches ?? []) {
        const key = monthKey(point.year, point.month);
        monthTotals.set(
          key,
          (monthTotals.get(key) ?? 0) +
            (point.ai_search_volume ?? point.search_volume ?? 0),
        );
      }
      return {
        ...prompt,
        keyword: prompt.keyword || toSearchKeyword(prompt.text),
        demand: volume,
        trend: hit ? trend : prompt.trend || "stable",
        trendDelta: hit ? trendDelta : prompt.trendDelta || 0,
        difficulty: hit ? estimateDifficulty(volume) : prompt.difficulty || 0,
        intent: prompt.intent || inferIntent(prompt.text),
        cluster:
          prompt.cluster && prompt.cluster !== "Unclustered"
            ? prompt.cluster
            : inferCluster(prompt.text),
        engines: prompt.engines?.length ? prompt.engines : ["Google AI Overview"],
      };
    });

    const trendSeries: TrendSeriesPoint[] = Array.from(monthTotals.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([date, demand]) => ({
        date,
        demand: Math.round(demand),
        visibility: 0,
        citations: 0,
      }));

    const matched = enriched.filter((prompt) => prompt.demand > 0).length;
    return {
      prompts: enriched,
      trendSeries,
      source: "dataforseo",
      note:
        matched === 0
          ? "DataForSEO returned no AI search volume for these phrases."
          : `AI search volume matched ${matched} of ${enriched.length} prompts. Difficulty is estimated from volume.`,
    };
  } catch (error) {
    return {
      prompts: base.map((prompt) => ({
        ...prompt,
        keyword: prompt.keyword || toSearchKeyword(prompt.text),
        demand: 0,
        engines: prompt.engines?.length ? prompt.engines : ["Google AI Overview"],
      })),
      trendSeries: [],
      source: "dataforseo",
      note: `AI search volume failed (${error instanceof Error ? error.message : "unknown"}). Demand is blank rather than filled with demo numbers.`,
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
  observedPrompts: Prompt[];
  source: "dataforseo" | "mock";
  note?: string;
}

function namePattern(name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").trim();
  if (!escaped) return null;
  return new RegExp(`\\b${escaped}\\b`, "i");
}

function textMentions(text: string, name: string) {
  const pattern = namePattern(name);
  return Boolean(pattern && pattern.test(text));
}

function excerptAround(text: string, name: string) {
  const plain = text.replace(/\s+/g, " ").trim();
  const index = plain.toLowerCase().indexOf(name.toLowerCase());
  if (index < 0) return plain.slice(0, 220);
  const start = Math.max(0, index - 80);
  return plain.slice(start, start + 240);
}

function lexiconSentiment(text: string): Sentiment {
  const lower = text.toLowerCase();
  const positive = (lower.match(/\b(best|leading|trusted|strong|recommended|popular|excellent|top)\b/g) || []).length;
  const negative = (lower.match(/\b(avoid|weak|poor|limited|expensive|missing|worse|complaint)\b/g) || []).length;
  if (positive > negative) return "positive";
  if (negative > positive) return "negative";
  return "neutral";
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

interface MentionSource {
  snippet?: string | null;
  source_name?: string | null;
  title?: string | null;
  domain?: string | null;
  url?: string | null;
  rank?: number | null;
  position?: number | null;
}

interface MentionItem {
  platform?: string;
  model_name?: string;
  question?: string;
  answer?: string;
  sources?: MentionSource[] | null;
  ai_search_volume?: number;
  monthly_searches?: MonthlyPoint[] | null;
}

function engineLabel(item: MentionItem) {
  if (item.model_name === "google_ai_overview" || item.platform === "google") {
    return "Google AI Overview";
  }
  return item.model_name || item.platform || "AI answer";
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
      const brandHost = hostname(brand.website);
      const brandLinked = brandHost
        ? domain.includes(brandHost)
        : domain.includes(brand.name.toLowerCase().replace(/\s+/g, ""));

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

  const dates = [0, 14, 30, 45, 60, 75, 90]
    .map((daysAgo) => {
      const d = new Date(now - daysAgo * 864e5);
      return d.toISOString().slice(0, 10);
    })
    .reverse();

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
      competitors[name] = Number(
        (1.5 + i * 0.45 + (hashString(`${date}:${name}`) % 10) / 20).toFixed(1),
      );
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
    observedPrompts: [],
  };
}

function categoryKeyword(brand: Brand) {
  const raw = (brand.categoryKeyword || brand.topic || brand.name).trim();
  return toSearchKeyword(raw).slice(0, 80);
}

/**
 * Pull Google AI Overview questions for the category, then see which answers
 * name the brand or its competitors. One indexed lookup, not a live model call per prompt.
 */
export async function fetchVisibilityBundle(
  brand: Brand,
  prompts: Prompt[],
): Promise<VisibilityBundle> {
  if (!hasDataForSeoCredentials()) {
    return {
      ...simulateVisibility(brand, prompts),
      source: "mock",
      note: "DATAFORSEO credentials unset — demo visibility.",
    };
  }

  const keyword = categoryKeyword(brand);
  try {
    const live = await postJson<
      DfsEnvelope<{
        total_count?: number;
        items?: MentionItem[] | null;
      }>
    >(
      MENTIONS_URL,
      [
        {
          language_name: "English",
          location_code: 2840,
          platform: "google",
          target: [
            {
              keyword,
              search_filter: "include",
              search_scope: ["question"],
              match_type: "word_match",
            },
          ],
          order_by: ["ai_search_volume,desc"],
          limit: 8,
        },
      ],
      { headers: { Authorization: authHeader() }, timeoutMs: 40_000 },
    );

    const result = assertTask(live, "LLM mentions");
    const items = (result.items ?? []).filter((item) => item.question);
    return normalizeMentions(brand, items, keyword, result.total_count ?? items.length);
  } catch (error) {
    return {
      mentions: [],
      citations: [],
      sovHistory: [],
      rankingHistory: [],
      sentiment: [],
      trendSeries: [],
      observedPrompts: [],
      source: "dataforseo",
      note: `AI Overview lookup failed (${error instanceof Error ? error.message : "unknown"}).`,
    };
  }
}

function normalizeMentions(
  brand: Brand,
  items: MentionItem[],
  keyword: string,
  totalCount: number,
): VisibilityBundle {
  const capturedAt = new Date().toISOString();
  const today = capturedAt.slice(0, 10);
  const brandHost = hostname(brand.website);
  const entities = [brand.name, ...brand.competitors.filter(Boolean)];
  const mentions: Mention[] = [];
  const citations: Citation[] = [];
  const observedPrompts: Prompt[] = [];
  const hitCounts = new Map<string, number>(entities.map((name) => [name, 0]));

  items.forEach((item, index) => {
    const question = item.question!.trim();
    const answer = item.answer || "";
    const haystack = `${question}\n${answer}`;
    const engine = engineLabel(item);
    const promptId = `obs_${hashString(question).toString(36)}`;
    const named = entities.filter((name) => textMentions(haystack, name));
    named.forEach((name) => hitCounts.set(name, (hitCounts.get(name) ?? 0) + 1));

    const brandNamed = named.includes(brand.name);
    const order = brandNamed
      ? answer.toLowerCase().indexOf(brand.name.toLowerCase())
      : -1;
    const earlier = entities.filter((name) => {
      const at = answer.toLowerCase().indexOf(name.toLowerCase());
      return at >= 0 && (order < 0 || at < order);
    }).length;

    mentions.push({
      id: `m_${promptId}_brand`,
      brandId: brand.id,
      brandName: brand.name,
      promptId,
      promptText: question,
      engine,
      position: brandNamed ? earlier + 1 : null,
      mentioned: brandNamed,
      sentiment: brandNamed ? lexiconSentiment(excerptAround(answer, brand.name)) : "neutral",
      snippet: brandNamed
        ? excerptAround(answer, brand.name)
        : named.length
          ? `Answer names ${named.join(", ")} and not ${brand.name}.`
          : `${brand.name} is not named in this AI Overview.`,
      capturedAt,
    });

    for (const name of named.filter((entry) => entry !== brand.name)) {
      mentions.push({
        id: `m_${promptId}_${hashString(name).toString(36)}`,
        brandId: `comp_${name}`,
        brandName: name,
        promptId,
        promptText: question,
        engine,
        position: null,
        mentioned: true,
        sentiment: lexiconSentiment(excerptAround(answer, name)),
        snippet: excerptAround(answer, name),
        capturedAt,
      });
    }

    const { trend, trendDelta } = trendFromMonthly(item.monthly_searches ?? undefined);
    observedPrompts.push({
      id: promptId,
      text: question.endsWith("?") ? question : question,
      keyword: toSearchKeyword(question),
      demand: Math.round(item.ai_search_volume ?? 0),
      trend,
      trendDelta,
      difficulty: estimateDifficulty(item.ai_search_volume ?? 0),
      intent: inferIntent(question),
      opportunity: 0,
      cluster: inferCluster(question),
      engines: [engine],
    });

    for (const source of item.sources ?? []) {
      if (!source.url || !source.domain) continue;
      const domain = source.domain.replace(/^www\./, "");
      citations.push({
        id: `c_${promptId}_${hashString(source.url).toString(36)}`,
        url: source.url,
        domain,
        title: source.title || source.source_name || domain,
        promptId,
        promptText: question,
        engine,
        brandLinked: Boolean(brandHost) && domain.includes(brandHost),
        mentions: 1,
        authority: Math.max(10, 100 - (source.rank ?? source.position ?? index + 1) * 8),
      });
    }
  });

  const denominator = Math.max(items.length, 1);
  const competitors: Record<string, number> = {};
  for (const name of brand.competitors) {
    competitors[name] = Math.round(((hitCounts.get(name) ?? 0) / denominator) * 100);
  }
  const brandShare = Math.round(((hitCounts.get(brand.name) ?? 0) / denominator) * 100);

  const sentiment = sentimentBreakdown(mentions, entities);

  const note =
    items.length === 0
      ? `No Google AI Overview questions indexed for “${keyword}”.`
      : `${items.length} AI Overview questions for “${keyword}” (${totalCount.toLocaleString()} indexed). Share is how often each name appears in this set.`;

  return {
    mentions,
    citations,
    sovHistory: items.length
      ? [{ date: today, brand: brandShare, competitors }]
      : [],
    rankingHistory: [],
    sentiment,
    trendSeries: [],
    observedPrompts,
    source: "dataforseo",
    note,
  };
}

function sentimentBreakdown(
  mentions: Mention[],
  entities: string[],
): SentimentBreakdown[] {
  return entities
    .map((name) => {
      const rows = mentions.filter((mention) => mention.brandName === name && mention.mentioned);
      if (!rows.length) return null;
      const positive = rows.filter((row) => row.sentiment === "positive").length;
      const negative = rows.filter((row) => row.sentiment === "negative").length;
      const total = rows.length;
      return {
        brand: name,
        positive: Math.round((positive / total) * 100),
        negative: Math.round((negative / total) * 100),
        neutral: Math.max(
          0,
          100 -
            Math.round((positive / total) * 100) -
            Math.round((negative / total) * 100),
        ),
      };
    })
    .filter((row): row is SentimentBreakdown => Boolean(row));
}

export async function fetchLlmMentions(promptTexts: string[]): Promise<{
  source: "dataforseo" | "mock";
  note: string;
  count: number;
}> {
  if (!hasDataForSeoCredentials()) {
    return {
      source: "mock",
      note: "DATAFORSEO credentials unset — demo mentions.",
      count: promptTexts.length,
    };
  }

  const keyword = toSearchKeyword(promptTexts[0] || "");
  if (!keyword) {
    return {
      source: "dataforseo",
      note: "No keyword to look up.",
      count: 0,
    };
  }

  try {
    const live = await postJson<DfsEnvelope<{ items_count?: number }>>(
      MENTIONS_URL,
      [
        {
          language_name: "English",
          location_code: 2840,
          platform: "google",
          target: [
            {
              keyword,
              search_filter: "include",
              search_scope: ["question"],
              match_type: "word_match",
            },
          ],
          limit: 5,
        },
      ],
      { headers: { Authorization: authHeader() }, timeoutMs: 40_000 },
    );
    const result = assertTask(live, "LLM mentions");
    return {
      source: "dataforseo",
      note: "AI Overview lookup succeeded.",
      count: result.items_count ?? promptTexts.length,
    };
  } catch (error) {
    return {
      source: "dataforseo",
      note: `AI Overview lookup failed (${error instanceof Error ? error.message : "unknown"}).`,
      count: 0,
    };
  }
}
