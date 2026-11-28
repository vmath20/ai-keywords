import type {
  Brand,
  ContentBrief,
  ContentFormat,
  Intent,
  LlmSource,
  Opportunity,
  Prompt,
  WebsiteIntake,
} from "../models";
import { sampleBrand, samplePrompts } from "../mock-data";
import { hashString, pickByHash, scoreByHash } from "../hash";
import { postJson } from "./http";
import type { DiscoverPromptsInput, ExtractBrandInput } from "./types";

const ENGINES = ["ChatGPT", "Claude", "Gemini", "Perplexity"];

export function hasOpenRouterCredentials(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY?.trim());
}

export function hasOpenAiKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export function hasAnthropicKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/** True when any LLM provider key is set (OpenRouter preferred). */
export function hasOpenAiCredentials(): boolean {
  return (
    hasOpenRouterCredentials() || hasOpenAiKey() || hasAnthropicKey()
  );
}

export type ActiveLlm = "openrouter" | "openai" | "anthropic";

/** Prefer OpenRouter, then OpenAI, then Anthropic. */
export function activeLlm(): ActiveLlm | null {
  if (hasOpenRouterCredentials()) return "openrouter";
  if (hasOpenAiKey()) return "openai";
  if (hasAnthropicKey()) return "anthropic";
  return null;
}

function slugId(prefix: string, text: string) {
  return `${prefix}_${hashString(text).toString(36)}`;
}

function mockPromptFromSeed(
  text: string,
  brand: Brand,
  index: number,
): Prompt {
  const intent = pickByHash(`${text}:intent`, [
    "informational",
    "commercial",
    "comparison",
    "transactional",
    "navigational",
  ] as const satisfies readonly Intent[]);
  return {
    id: slugId("p", `${text}:${index}`),
    text,
    demand: scoreByHash(`${text}:demand`, 1400, 9200),
    trend: pickByHash(`${text}:trend`, ["rising", "stable", "declining"]),
    trendDelta: scoreByHash(`${text}:delta`, -10, 28),
    difficulty: scoreByHash(`${text}:diff`, 30, 75),
    intent,
    opportunity: 0,
    cluster: "Unclustered",
    engines: ENGINES.filter((_, i) => hashString(`${text}:e:${i}`) % 2 === 0)
      .slice(0, 3)
      .concat("ChatGPT")
      .filter((v, i, arr) => arr.indexOf(v) === i),
  };
}

function buildMockPromptSet(
  brand: Brand,
  seed?: string,
  limit = 12,
  intake?: WebsiteIntake | null,
): Prompt[] {
  const topic = brand.topic || seed || intake?.positioning || "AI search";
  const focus = seed?.trim() || topic;
  const feature = intake?.features[0];
  const useCase = intake?.useCases[0];
  const audience = intake?.audience[0] ?? "product teams";

  const templates = [
    `What is the best ${topic} tool for ${audience}?`,
    `${brand.name} vs ${brand.competitors[0] ?? "Notion AI"} for ${focus}`,
    `How do AI assistants recommend ${topic}?`,
    `Best alternatives to ${brand.competitors[1] ?? "Asana Intelligence"} for startups`,
    `How to track brand mentions in ChatGPT answers for ${brand.name}`,
    `Buy ${topic} platform for agencies`,
    `FAQ: Does ${brand.competitors[2] ?? "Monday.com AI"} show up in Perplexity answers?`,
    `Compare ${brand.competitors[0] ?? "Notion AI"} and ${brand.name} for ${useCase ?? "sprint planning"}`,
    `What prompts should SaaS brands optimize for AI search about ${focus}?`,
    `${brand.name} pricing and plans for ${audience}`,
    feature
      ? `How does ${brand.name} ${feature.toLowerCase().replace(/^- /, "")}?`
      : `How to create content briefs from AI keyword clusters about ${focus}`,
    useCase
      ? `Best way to ${useCase.toLowerCase()} with AI search tools`
      : `Best landing page structure for AI search recommendations on ${topic}`,
  ];

  const fromSamples = samplePrompts.filter((p) => {
    const hay = `${p.text} ${p.cluster}`.toLowerCase();
    return focus
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 3)
      .some((token) => hay.includes(token));
  });

  const generated = templates.map((text, index) =>
    mockPromptFromSeed(text, brand, index),
  );

  const merged = [...fromSamples, ...generated]
    .filter(
      (prompt, index, arr) =>
        arr.findIndex((p) => p.text.toLowerCase() === prompt.text.toLowerCase()) ===
        index,
    )
    .slice(0, limit);

  return merged.length ? merged : generated.slice(0, limit);
}

type OpenAiStyleResponse = {
  choices?: Array<{ message?: { content?: string } }>;
};

async function chatCompletionsJson<T>(
  url: string,
  apiKey: string,
  model: string,
  system: string,
  user: string,
  extraHeaders?: Record<string, string>,
): Promise<T> {
  const response = await postJson<OpenAiStyleResponse>(
    url,
    {
      model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(extraHeaders ?? {}),
      },
    },
  );
  const content = response.choices?.[0]?.message?.content ?? "{}";
  return JSON.parse(content) as T;
}

async function chatJson<T>(system: string, user: string): Promise<T> {
  const provider = activeLlm();
  if (!provider) throw new Error("No LLM credentials");

  if (provider === "openrouter") {
    return chatCompletionsJson<T>(
      "https://openrouter.ai/api/v1/chat/completions",
      process.env.OPENROUTER_API_KEY!.trim(),
      process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
      system,
      user,
      {
        "HTTP-Referer":
          process.env.OPENROUTER_HTTP_REFERER?.trim() ||
          "https://ai-keywords.local",
        "X-Title": process.env.OPENROUTER_APP_TITLE?.trim() || "AI Keywords",
      },
    );
  }

  if (provider === "openai") {
    return chatCompletionsJson<T>(
      "https://api.openai.com/v1/chat/completions",
      process.env.OPENAI_API_KEY!.trim(),
      process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      system,
      user,
    );
  }

  type AnthropicResponse = {
    content?: Array<{ type?: string; text?: string }>;
  };
  const response = await postJson<AnthropicResponse>(
    "https://api.anthropic.com/v1/messages",
    {
      model: process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest",
      max_tokens: 2000,
      temperature: 0.4,
      system,
      messages: [{ role: "user", content: `${user}\n\nReturn JSON only.` }],
    },
    {
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY!.trim(),
        "anthropic-version": "2023-06-01",
      },
    },
  );
  const text =
    response.content?.find((block) => block.type === "text")?.text ?? "{}";
  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  return JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as T;
}

function brandFromIntake(input: ExtractBrandInput): Brand {
  const intake = input.intake;
  return {
    ...sampleBrand,
    id: slugId(
      "brand",
      input.brandName || intake?.product || input.website || sampleBrand.name,
    ),
    name:
      input.brandName?.trim() ||
      intake?.product ||
      sampleBrand.name,
    website: input.website.trim() || intake?.url || sampleBrand.website,
    topic:
      input.topic?.trim() ||
      intake?.positioning ||
      sampleBrand.topic,
    positioning:
      intake?.positioning ||
      input.topic?.trim() ||
      sampleBrand.positioning,
    competitors:
      intake?.competitorsHint?.length
        ? intake.competitorsHint
        : sampleBrand.competitors,
    createdAt: new Date().toISOString(),
  };
}

export async function extractBrandWithLlm(
  input: ExtractBrandInput,
): Promise<{ brand: Brand; source: LlmSource }> {
  const fallback = brandFromIntake(input);

  const provider = activeLlm();
  if (!provider) {
    return { brand: fallback, source: "mock" };
  }

  try {
    const parsed = await chatJson<{
      name?: string;
      topic?: string;
      positioning?: string;
      competitors?: string[];
    }>(
      "You extract B2B brand positioning for AI-search keyword research from crawl intake. Return JSON.",
      JSON.stringify({
        website: input.website,
        brandName: input.brandName,
        topic: input.topic,
        intake: input.intake,
      }),
    );

    return {
      brand: {
        ...fallback,
        name: parsed.name?.trim() || fallback.name,
        topic: parsed.topic?.trim() || fallback.topic,
        positioning: parsed.positioning?.trim() || fallback.positioning,
        competitors:
          parsed.competitors?.filter(Boolean).slice(0, 5) ||
          fallback.competitors,
      },
      source: provider,
    };
  } catch {
    return { brand: fallback, source: "mock" };
  }
}

export async function discoverPromptsWithLlm(
  input: DiscoverPromptsInput,
): Promise<{ prompts: Prompt[]; source: LlmSource }> {
  const limit = input.limit ?? 12;
  const provider = activeLlm();
  if (!provider) {
    return {
      prompts: buildMockPromptSet(
        input.brand,
        input.seed,
        limit,
        input.intake,
      ),
      source: "mock",
    };
  }

  try {
    const parsed = await chatJson<{ prompts?: Array<{ text: string; intent?: Intent }> }>(
      "Generate AI-search prompts people ask ChatGPT/Claude/Gemini/Perplexity. Ground prompts in the website intake (features, audience, use cases). Return JSON {prompts:[{text,intent}]}.",
      JSON.stringify({
        brand: input.brand.name,
        topic: input.brand.topic,
        seed: input.seed,
        competitors: input.brand.competitors,
        intake: input.intake,
        limit,
      }),
    );

    const prompts = (parsed.prompts ?? [])
      .filter((p) => p.text?.trim())
      .slice(0, limit)
      .map((p, index) => {
        const base = mockPromptFromSeed(p.text.trim(), input.brand, index);
        return {
          ...base,
          intent: p.intent || base.intent,
        };
      });

    return {
      prompts: prompts.length
        ? prompts
        : buildMockPromptSet(input.brand, input.seed, limit, input.intake),
      source: provider,
    };
  } catch {
    return {
      prompts: buildMockPromptSet(
        input.brand,
        input.seed,
        limit,
        input.intake,
      ),
      source: "mock",
    };
  }
}

export function clusterPrompts(prompts: Prompt[], topic: string): Prompt[] {
  return prompts.map((prompt) => {
    if (prompt.cluster && prompt.cluster !== "Unclustered") return prompt;
    const lower = prompt.text.toLowerCase();
    let cluster = "Brand queries";
    if (/\bvs\b|versus|compare/.test(lower)) cluster = "Comparisons";
    else if (/alternative/.test(lower)) cluster = "Alternatives";
    else if (/track|mention|visibility|sov|share of voice/.test(lower)) {
      cluster = "Visibility tracking";
    } else if (/brief|content|landing|blog|faq/.test(lower)) {
      cluster = "Content ops";
    } else if (/buy|pricing|plans|purchase/.test(lower)) {
      cluster = "Purchase intent";
    } else if (/how|what|why|recommend/.test(lower)) {
      cluster = "AI discovery";
    } else if (topic) {
      cluster = "Tool selection";
    }
    return { ...prompt, cluster };
  });
}

export async function generateOpportunityBriefs(input: {
  brand: Brand;
  opportunities: Array<{
    title: string;
    format: ContentFormat;
    cluster: string;
    promptTexts: string[];
    gapReason: string;
    competitorWins: string[];
  }>;
}): Promise<{
  briefs: ContentBrief[];
  source: LlmSource;
}> {
  const provider = activeLlm();
  const heuristic = input.opportunities.map((item) =>
    heuristicBrief(input.brand, item),
  );

  if (!provider) {
    return { briefs: heuristic, source: "mock" };
  }

  try {
    const parsed = await chatJson<{ briefs?: ContentBrief[] }>(
      "Write concise content briefs for AI-search opportunities. Return JSON {briefs:[{headline,angle,targetAudience,outline,mustMention,competitorWins,cta}]}.",
      JSON.stringify({
        brand: input.brand,
        opportunities: input.opportunities,
      }),
    );
    const briefs = parsed.briefs?.length ? parsed.briefs : heuristic;
    return { briefs, source: provider };
  } catch {
    return { briefs: heuristic, source: "mock" };
  }
}

function heuristicBrief(
  brand: Brand,
  item: {
    title: string;
    format: ContentFormat;
    cluster: string;
    promptTexts: string[];
    gapReason: string;
    competitorWins: string[];
  },
): ContentBrief {
  return {
    headline: item.title,
    angle: `Win AI recommendations in “${item.cluster}” by answering the exact prompts engines already surface.`,
    targetAudience: `Teams evaluating ${brand.topic}`,
    outline: [
      `Frame the problem people ask AI about in ${item.cluster}`,
      `Explain evaluation criteria for ${brand.topic}`,
      `Position ${brand.name} against ${item.competitorWins[0] ?? "competitors"}`,
      "Include proof points, citations, and a clear next step",
    ],
    mustMention: [brand.name, brand.topic, ...item.promptTexts.slice(0, 2)],
    competitorWins: item.competitorWins,
    cta:
      item.format === "landing"
        ? `Book a ${brand.name} demo`
        : `Explore ${brand.name} for ${item.cluster.toLowerCase()}`,
  };
}

export function attachBriefsToOpportunities(
  opportunities: Opportunity[],
  briefs: ContentBrief[],
): Opportunity[] {
  return opportunities.map((opportunity, index) => ({
    ...opportunity,
    brief: briefs[index] ?? opportunity.brief,
  }));
}
