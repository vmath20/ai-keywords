"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireUserId } from "./guard";

type ProviderId = "openai" | "gemini" | "anthropic" | "perplexity";

type SearchHit = {
  provider: ProviderId;
  model: string;
  answer: string;
  citations: { url: string; title?: string }[];
};

type MentionDraft = {
  answerId: Id<"checkAnswers">;
  promptId: Id<"prompts">;
  provider: string;
  name: string;
  normalized: string;
  role: "customer" | "competitor" | "other";
  recommended: boolean;
  position?: number;
  sentiment: "positive" | "neutral" | "negative";
  context: string;
  kind: string;
  features: string[];
};

const LABELS: Record<ProviderId, string> = {
  openai: "ChatGPT",
  gemini: "Google AI Overview",
  anthropic: "Claude",
  perplexity: "Perplexity",
};

export const runQuickCheck = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<Id<"checkRuns">> => {
    const userId = await requireUserId(ctx);
    const profile = await ctx.runQuery(internal.checkData.promptsForCheck, {
      projectId: args.projectId,
      userId,
    });
    if (profile.prompts.length === 0) throw new Error("Add a few questions before the check.");
    const providers = chooseProviders();
    if (providers.length === 0) {
      throw new Error("Add an OpenAI, Gemini, Anthropic, Perplexity, or OpenRouter key on Convex.");
    }
    const runId = await ctx.runMutation(internal.checkData.startRun, {
      projectId: args.projectId,
      userId,
      promptIds: profile.prompts.map((item) => item.id),
      providers: providers.map((item) => LABELS[item]),
    });
    try {
      const saved: { answerId: Id<"checkAnswers">; provider: ProviderId; promptId: Id<"prompts">; answer: string }[] = [];
      for (const batch of chunks(profile.prompts, 2)) {
        const results = await Promise.all(
          batch.flatMap((prompt) =>
            providers.map(async (provider) => {
              const started = Date.now();
              try {
                const hit = await ask(provider, prompt.question);
                const answerId = await ctx.runMutation(internal.checkData.saveAnswer, {
                  runId,
                  projectId: args.projectId,
                  promptId: prompt.id,
                  provider: LABELS[provider],
                  model: hit.model,
                  promptText: prompt.question,
                  answer: hit.answer.slice(0, 12000),
                  status: "ok" as const,
                  latencyMs: Date.now() - started,
                  citations: hit.citations.slice(0, 12),
                });
                saved.push({ answerId, provider, promptId: prompt.id, answer: hit.answer });
              } catch (caught) {
                await ctx.runMutation(internal.checkData.saveAnswer, {
                  runId,
                  projectId: args.projectId,
                  promptId: prompt.id,
                  provider: LABELS[provider],
                  model: modelFor(provider),
                  promptText: prompt.question,
                  answer: "",
                  status: "error" as const,
                  error: caught instanceof Error ? caught.message : "Request failed",
                  latencyMs: Date.now() - started,
                  citations: [],
                });
              }
            }),
          ),
        );
        void results;
      }
      const mentions = await extractMentions(saved, profile.name, profile.competitors, profile.aliases);
      if (mentions.length) {
        await ctx.runMutation(internal.checkData.saveMentions, {
          runId,
          projectId: args.projectId,
          mentions,
        });
      }
      await ctx.runMutation(internal.checkData.finishRun, { runId, status: "done" });
      return runId;
    } catch (caught) {
      await ctx.runMutation(internal.checkData.finishRun, {
        runId,
        status: "error",
        error: caught instanceof Error ? caught.message : "The check failed.",
      });
      throw caught;
    }
  },
});

function chooseProviders(): ProviderId[] {
  const official: ProviderId[] = [];
  if (process.env.OPENAI_API_KEY?.trim()) official.push("openai");
  if (process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim()) official.push("gemini");
  if (process.env.ANTHROPIC_API_KEY?.trim()) official.push("anthropic");
  if (process.env.PERPLEXITY_API_KEY?.trim()) official.push("perplexity");
  if (official.length) return official.slice(0, 3);
  if (process.env.OPENROUTER_API_KEY?.trim()) return ["perplexity", "openai"];
  return [];
}

function modelFor(provider: ProviderId) {
  if (provider === "openai") return process.env.OPENAI_API_KEY ? "gpt-4o-mini" : "openai/gpt-4o-mini:online";
  if (provider === "gemini") return "gemini-2.0-flash";
  if (provider === "anthropic") return "claude-sonnet-4-5";
  return process.env.PERPLEXITY_API_KEY ? "sonar" : "perplexity/sonar";
}

async function ask(provider: ProviderId, prompt: string): Promise<SearchHit> {
  if (provider === "openai" && process.env.OPENAI_API_KEY?.trim()) return askOpenAI(prompt);
  if (provider === "gemini" && (process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim())) {
    return askGemini(prompt);
  }
  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY?.trim()) return askAnthropic(prompt);
  if (provider === "perplexity" && process.env.PERPLEXITY_API_KEY?.trim()) return askPerplexity(prompt);
  return askOpenRouter(provider, prompt);
}

async function askOpenAI(prompt: string): Promise<SearchHit> {
  const payload = await postJson(
    "https://api.openai.com/v1/responses",
    {
      model: "gpt-4o-mini",
      tools: [{ type: "web_search" }],
      input: prompt,
    },
    { Authorization: `Bearer ${process.env.OPENAI_API_KEY!.trim()}` },
  );
  const output = Array.isArray(payload.output) ? payload.output : [];
  const texts: string[] = [];
  const citations: { url: string; title?: string }[] = [];
  for (const item of output) {
    const content = Array.isArray(item.content) ? item.content : [];
    for (const part of content) {
      if (typeof part.text === "string") texts.push(part.text);
      const annotations = Array.isArray(part.annotations) ? part.annotations : [];
      for (const note of annotations) {
        if (note.type === "url_citation" && note.url) citations.push({ url: note.url, title: note.title });
      }
    }
  }
  return { provider: "openai", model: "gpt-4o-mini", answer: texts.join("\n").trim(), citations };
}

async function askGemini(prompt: string): Promise<SearchHit> {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  const payload = await postJson(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
    },
    {},
  );
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  const answer = parts.map((part: { text?: string }) => part.text ?? "").join("\n").trim();
  const chunks = payload.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const citations = chunks
    .map((chunk: { web?: { uri?: string; title?: string } }) =>
      chunk.web?.uri ? { url: chunk.web.uri, title: chunk.web.title } : null,
    )
    .filter(Boolean) as { url: string; title?: string }[];
  return { provider: "gemini", model: "gemini-2.0-flash", answer, citations };
}

async function askAnthropic(prompt: string): Promise<SearchHit> {
  const payload = await postJson(
    "https://api.anthropic.com/v1/messages",
    {
      model: "claude-sonnet-4-5",
      max_tokens: 1200,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: prompt }],
    },
    {
      "x-api-key": process.env.ANTHROPIC_API_KEY!.trim(),
      "anthropic-version": "2023-06-01",
    },
  );
  const content = Array.isArray(payload.content) ? payload.content : [];
  const texts = content.filter((part: { type?: string }) => part.type === "text").map((part: { text?: string }) => part.text ?? "");
  const citations: { url: string; title?: string }[] = [];
  for (const part of content) {
    for (const cite of part.citations ?? []) {
      if (cite.url) citations.push({ url: cite.url, title: cite.title });
    }
  }
  return { provider: "anthropic", model: "claude-sonnet-4-5", answer: texts.join("\n").trim(), citations };
}

async function askPerplexity(prompt: string): Promise<SearchHit> {
  const payload = await postJson(
    "https://api.perplexity.ai/chat/completions",
    {
      model: "sonar",
      messages: [{ role: "user", content: prompt }],
    },
    { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY!.trim()}` },
  );
  const answer = String(payload.choices?.[0]?.message?.content ?? "");
  const citations = (Array.isArray(payload.citations) ? payload.citations : []).map((url: string) => ({ url }));
  return { provider: "perplexity", model: "sonar", answer, citations };
}

async function askOpenRouter(provider: ProviderId, prompt: string): Promise<SearchHit> {
  const model = provider === "perplexity" ? "perplexity/sonar" : "openai/gpt-4o-mini:online";
  const payload = await postJson(
    "https://openrouter.ai/api/v1/chat/completions",
    { model, messages: [{ role: "user", content: prompt }] },
    {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!.trim()}`,
      "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
      "X-Title": "Keyword Ninja",
    },
  );
  const answer = String(payload.choices?.[0]?.message?.content ?? "");
  const citations = (Array.isArray(payload.citations) ? payload.citations : [])
    .map((item: string | { url?: string; title?: string }) =>
      typeof item === "string" ? { url: item } : item.url ? { url: item.url, title: item.title } : null,
    )
    .filter(Boolean) as { url: string; title?: string }[];
  return { provider, model, answer, citations };
}

async function extractMentions(
  answers: { answerId: Id<"checkAnswers">; provider: ProviderId; promptId: Id<"prompts">; answer: string }[],
  customer: string,
  competitors: string[],
  aliases: { alias: string; canonical: string }[],
): Promise<MentionDraft[]> {
  const usable = answers.filter((item) => item.answer.trim());
  if (!usable.length || !process.env.OPENROUTER_API_KEY?.trim()) {
    return knownMentions(usable, customer, competitors, aliases);
  }
  const packed = usable
    .map((item, index) => `[${index}] ${item.answer.slice(0, 1800)}`)
    .join("\n\n");
  try {
    const payload = await postJson(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'Extract companies, brands, and products named in each answer. Return JSON {"mentions":[{"index":0,"name":"","recommended":false,"position":1,"sentiment":"neutral","context":"","kind":"mention","features":[]}]} . sentiment is positive, neutral, or negative. kind is best, alternative, comparison, or mention. position is the recommendation order, starting at 1, only when recommended.',
          },
          { role: "user", content: packed },
        ],
      },
      {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY.trim()}`,
        "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
        "X-Title": "Keyword Ninja",
      },
    );
    const content = String(payload.choices?.[0]?.message?.content ?? "");
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    const parsed = JSON.parse(content.slice(start, end + 1)) as {
      mentions?: Array<{
        index?: number;
        name?: string;
        recommended?: boolean;
        position?: number;
        sentiment?: string;
        context?: string;
        kind?: string;
        features?: string[];
      }>;
    };
    const rows: MentionDraft[] = [];
    for (const item of parsed.mentions ?? []) {
      const source = usable[Number(item.index)];
      const name = String(item.name ?? "").replace(/\s+/g, " ").trim();
      if (!source || name.length < 2) continue;
      const sentiment: MentionDraft["sentiment"] =
        item.sentiment === "positive" || item.sentiment === "negative" ? item.sentiment : "neutral";
      rows.push({
        answerId: source.answerId,
        promptId: source.promptId,
        provider: LABELS[source.provider],
        name,
        normalized: normalizeName(name),
        role: roleFor(resolveAlias(name, aliases), customer, competitors),
        recommended: Boolean(item.recommended),
        position: typeof item.position === "number" ? item.position : undefined,
        sentiment,
        context: String(item.context ?? "").slice(0, 280),
        kind: String(item.kind ?? "mention").slice(0, 40),
        features: Array.isArray(item.features) ? item.features.map(String).slice(0, 6) : [],
      });
    }
    return rows.length ? rows : knownMentions(usable, customer, competitors, aliases);
  } catch {
    return knownMentions(usable, customer, competitors, aliases);
  }
}

function knownMentions(
  answers: { answerId: Id<"checkAnswers">; provider: ProviderId; promptId: Id<"prompts">; answer: string }[],
  customer: string,
  competitors: string[],
  aliases: { alias: string; canonical: string }[],
): MentionDraft[] {
  const names = [...new Set([customer, ...competitors, ...aliases.map((item) => item.alias)])];
  const rows: MentionDraft[] = [];
  for (const answer of answers) {
    const hay = answer.answer.toLowerCase();
    for (const name of names) {
      if (name.length < 2 || !hay.includes(name.toLowerCase())) continue;
      rows.push({
        answerId: answer.answerId,
        promptId: answer.promptId,
        provider: LABELS[answer.provider],
        name,
        normalized: normalizeName(name),
        role: roleFor(resolveAlias(name, aliases), customer, competitors),
        recommended: false,
        sentiment: "neutral",
        context: "",
        kind: "mention",
        features: [] as string[],
      });
    }
  }
  return rows;
}

function resolveAlias(name: string, aliases: { alias: string; canonical: string }[]) {
  const key = normalizeName(name);
  const hit = aliases.find((item) => normalizeName(item.alias) === key || normalizeName(item.canonical) === key);
  return hit?.canonical || name;
}

function roleFor(name: string, customer: string, competitors: string[]) {
  if (namesMatch(name, customer)) return "customer" as const;
  if (competitors.some((item) => namesMatch(name, item))) return "competitor" as const;
  return "other" as const;
}

function namesMatch(left: string, right: string) {
  const a = normalizeName(left);
  const b = normalizeName(right);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  return a.includes(b) || b.includes(a);
}

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function chunks<T>(items: T[], size: number) {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) groups.push(items.slice(index, index + size));
  return groups;
}

async function postJson(url: string, body: unknown, headers: Record<string, string>) {
  let lastError = "Request failed";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28_000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await response.text();
      if (response.ok) return text ? JSON.parse(text) : {};
      lastError = `HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) throw new Error(lastError);
    } catch (caught) {
      lastError = caught instanceof Error ? caught.message : lastError;
      if (lastError.startsWith("HTTP 4") && !lastError.startsWith("HTTP 429")) throw new Error(lastError);
    } finally {
      clearTimeout(timer);
    }
    await new Promise((resolve) => setTimeout(resolve, 600 * 2 ** attempt));
  }
  throw new Error(lastError);
}
