import { postJson } from "../providers/http";
import { hasOpenRouterCredentials } from "../providers/openai";
import { MARKETS } from "./markets";
import { asStringList } from "./format";
import type { GeoBrand } from "./types";

export interface DraftKeyword {
  label: string;
  group: "core" | "idea";
  phrases: Record<string, string>;
}

export interface DraftPlan {
  category: string;
  keywords: DraftKeyword[];
  competitors: string[];
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function phrase(value: unknown, fallback: string) {
  const text = typeof value === "string" ? value : "";
  const cleaned = text
    .replace(/[?!.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return cleaned || fallback;
}

function parsePlan(raw: unknown, brandName: string): DraftPlan {
  const body = asRecord(raw);
  const category = phrase(body.category, "").slice(0, 60);
  const keywordSource = Array.isArray(body.keywords)
    ? body.keywords
    : Array.isArray(body.prompts)
      ? body.prompts
      : [];

  const keywords: DraftKeyword[] = [];
  for (const item of keywordSource) {
    const row = asRecord(item);
    const label = phrase(row.label || row.keyword || row.text, "");
    if (label.length < 2) continue;
    const group = row.group === "idea" ? "idea" : "core";
    const phrasesRaw = asRecord(row.phrases);
    const phrases: Record<string, string> = {};
    for (const market of MARKETS) {
      phrases[market.id] = phrase(phrasesRaw[market.id], label);
    }
    keywords.push({ label, group, phrases });
    if (keywords.length >= 12) break;
  }

  const brandKey = brandName.toLowerCase();
  const competitors = asStringList(body.competitors)
    .filter((name) => name.toLowerCase() !== brandKey)
    .slice(0, 5);

  if (!category || keywords.length < 4) {
    throw new Error("The model did not return a usable keyword set for this site.");
  }

  const core = keywords.filter((keyword) => keyword.group === "core");
  if (core.length === 0) {
    keywords.slice(0, 6).forEach((keyword) => {
      keyword.group = "core";
    });
  }

  return { category, keywords, competitors };
}

export async function planKeywords(input: {
  brand: GeoBrand;
  domain: string;
  pageExcerpt: string;
}): Promise<DraftPlan> {
  if (!hasOpenRouterCredentials()) {
    throw new Error("OPENROUTER_API_KEY is not set.");
  }

  const markets = MARKETS.map((market) => `${market.id} (${market.language})`).join(", ");
  const system = [
    "You build a GEO keyword board for one real product.",
    "Return JSON only.",
    "Use the brand description. Do not switch industries.",
    "category: 2-4 words a person would type into Google or an AI assistant.",
    "keywords: 6 core and 6 ideas.",
    "core = the product category and the jobs this product actually does.",
    "idea = adjacent searches a buyer in the same category would type, that this product could answer.",
    "Each keyword label is the English phrase, 2-4 words, no punctuation, no full sentence.",
    "phrases: the same intent written as a short search in each market's language.",
    "Market ids: " + markets + ".",
    "At most one keyword may be the brand name. The rest must be category language, not the brand.",
    "competitors: up to 4 real companies in this exact category. Never include the brand itself. If unsure, return fewer.",
    'Shape: {"category":"","keywords":[{"label":"","group":"core","phrases":{"US":"","UK":"","DE":"","FR":"","JP":"","IT":"","ES":"","BR":"","CA":"","AU":""}}],"competitors":[]}',
  ].join(" ");

  const user = [
    `Domain: ${input.domain}`,
    `Name: ${input.brand.name}`,
    `Description: ${input.brand.description || "unknown"}`,
    `Slogan: ${input.brand.slogan || "none"}`,
    `Industry: ${input.brand.industry || "unknown"}`,
    input.pageExcerpt ? `Page excerpt:\n${input.pageExcerpt.slice(0, 2500)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await postJson<{
    choices?: Array<{ message?: { content?: string } }>;
  }>(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      max_tokens: 2200,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!.trim()}`,
        "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
        "X-Title": process.env.OPENROUTER_APP_TITLE?.trim() || "AI Keywords",
      },
      timeoutMs: 25_000,
    },
  );

  const content = response.choices?.[0]?.message?.content ?? "";
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("The model did not return JSON.");
  }
  return parsePlan(JSON.parse(content.slice(start, end + 1)), input.brand.name);
}

export async function localizePhrases(labels: string[]) {
  const unique = Array.from(new Set(labels.map((label) => label.trim()).filter(Boolean))).slice(0, 14);
  const empty: Record<string, Record<string, string>> = {};
  for (const label of unique) empty[label.toLowerCase()] = {};
  if (!unique.length || !hasOpenRouterCredentials()) return empty;

  const system = [
    "Translate search phrases into the phrase a person would type in that country.",
    "Keep each translation under 8 words. Do not add punctuation.",
    "Return JSON only.",
    '{"items":[{"label":"","DE":"","FR":"","JP":"","IT":"","ES":"","BR":""}]}',
  ].join(" ");

  try {
    const response = await postJson<{
      choices?: Array<{ message?: { content?: string } }>;
    }>(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        max_tokens: 1600,
        messages: [
          { role: "system", content: system },
          { role: "user", content: JSON.stringify({ phrases: unique }) },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!.trim()}`,
          "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
          "X-Title": process.env.OPENROUTER_APP_TITLE?.trim() || "AI Keywords",
        },
        timeoutMs: 20_000,
      },
    );
    const content = response.choices?.[0]?.message?.content ?? "";
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start < 0 || end < start) return empty;
    const parsed = asRecord(JSON.parse(content.slice(start, end + 1)));
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    for (const item of items) {
      const row = asRecord(item);
      const label = phrase(row.label, "").toLowerCase();
      if (!label || !empty[label]) continue;
      for (const id of ["DE", "FR", "JP", "IT", "ES", "BR"]) {
        empty[label][id] = phrase(row[id], "");
      }
    }
    return empty;
  } catch {
    return empty;
  }
}
