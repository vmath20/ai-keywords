"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action, internalAction } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireUserId } from "./guard";

const PLATFORMS = [
  { id: "chatgpt", label: "ChatGPT", kind: "chat" as const },
  { id: "perplexity", label: "Perplexity", kind: "chat" as const },
  { id: "claude", label: "Claude", kind: "chat" as const },
  { id: "gemini", label: "Gemini", kind: "chat" as const },
  { id: "google_overview", label: "Google AI Overviews", kind: "serp" as const },
  { id: "google_ai_mode", label: "Google AI Mode", kind: "serp" as const },
  { id: "copilot", label: "Copilot Search (Bing)", kind: "serp" as const },
];

type Hit = { model: string; answer: string; citations: { url: string; title?: string }[] };

export const platforms = action({
  args: {},
  handler: async (ctx): Promise<{ id: string; label: string; available: boolean; note: string }[]> => {
    await requireUserId(ctx);
    return PLATFORMS.map((item) => ({
      id: item.id,
      label: item.label,
      available: ready(item.id),
      note: item.kind === "serp" ? "DataForSEO" : official(item.id) ? "Official API" : "OpenRouter",
    }));
  },
});

export const start = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<{ total: number; providers: string[] } | { error: string }> => {
    const userId = await requireUserId(ctx);
    await ctx.runQuery(internal.projects.getOwned, { projectId: args.projectId, userId });
    return await launch(ctx, args.projectId);
  },
});

export const startInternal = internalAction({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<{ total: number; providers: string[] } | { error: string }> => {
    return await launch(ctx, args.projectId);
  },
});

export const work = internalAction({
  args: { runId: v.id("checkRuns") },
  handler: async (ctx, args): Promise<{ remaining: number }> => {
    const claim = await ctx.runMutation(internal.scanData.claim, { runId: args.runId });
    if (!claim.projectId || claim.jobs.length === 0) {
      if (claim.remaining === 0) await ctx.runMutation(internal.scanData.finish, { runId: args.runId, status: "done" });
      return { remaining: 0 };
    }
    const bundle = await ctx.runQuery(internal.scanData.bundle, { projectId: claim.projectId });
    const saved: { answerId: Id<"checkAnswers">; provider: string; promptId: Id<"prompts">; answer: string }[] = [];
    for (const job of claim.jobs) {
      const started = Date.now();
      try {
        const hit = await ask(job.provider, job.question);
        const answerId = await ctx.runMutation(internal.checkData.saveAnswer, {
          runId: args.runId,
          projectId: claim.projectId,
          promptId: job.promptId,
          provider: job.provider,
          model: hit.model,
          promptText: job.question,
          answer: hit.answer.slice(0, 12000),
          status: "ok" as const,
          latencyMs: Date.now() - started,
          citations: hit.citations.slice(0, 12),
        });
        saved.push({ answerId, provider: job.provider, promptId: job.promptId, answer: hit.answer });
        await ctx.runMutation(internal.scanData.completeJob, { jobId: job.id, status: "done" });
      } catch (caught) {
        await ctx.runMutation(internal.checkData.saveAnswer, {
          runId: args.runId,
          projectId: claim.projectId,
          promptId: job.promptId,
          provider: job.provider,
          model: job.provider,
          promptText: job.question,
          answer: "",
          status: "error" as const,
          error: caught instanceof Error ? caught.message : "Request failed",
          latencyMs: Date.now() - started,
          citations: [],
        });
        await ctx.runMutation(internal.scanData.completeJob, { jobId: job.id, status: "error" });
      }
    }
    if (bundle && saved.length) {
      const mentions = await extract(saved, bundle.name, bundle.competitors, bundle.aliases);
      if (mentions.length) {
        await ctx.runMutation(internal.checkData.saveMentions, {
          runId: args.runId,
          projectId: claim.projectId,
          mentions,
        });
      }
    }
    const again = await ctx.runMutation(internal.scanData.claim, { runId: args.runId });
    if (again.jobs.length === 0 && again.remaining === 0) {
      await ctx.runMutation(internal.scanData.finish, { runId: args.runId, status: "done" });
      return { remaining: 0 };
    }
    await ctx.scheduler.runAfter(0, internal.scan.work, { runId: args.runId });
    return { remaining: again.remaining };
  },
});

async function launch(
  ctx: { runQuery: Function; runMutation: Function; scheduler: { runAfter: Function } },
  projectId: Id<"projects">,
): Promise<{ total: number; providers: string[] } | { error: string }> {
  const bundle = await ctx.runQuery(internal.scanData.bundle, { projectId });
  if (!bundle) return { error: "Project not found." };
  const chosen: (typeof PLATFORMS)[number][] = [];
  for (const id of (bundle.scanProviders.length ? bundle.scanProviders : ["chatgpt", "perplexity", "claude", "gemini"])) {
    const item = PLATFORMS.find((platform) => platform.id === id);
    if (item && ready(item.id)) chosen.push(item);
  }
  if (!chosen.length) return { error: "None of the selected platforms have a key on Convex yet." };
  const prepared = await ctx.runMutation(internal.scanData.prepare, {
    projectId,
    providers: chosen.map((item) => item.label),
  });
  if ("error" in prepared) return prepared;
  await ctx.scheduler.runAfter(0, internal.scan.work, { runId: prepared.runId });
  return { total: prepared.total, providers: chosen.map((item) => item.label) };
}

function ready(id: string) {
  const openRouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const serp = Boolean(process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim());
  if (id === "chatgpt") return Boolean(process.env.OPENAI_API_KEY?.trim() || openRouter);
  if (id === "perplexity") return Boolean(process.env.PERPLEXITY_API_KEY?.trim() || openRouter);
  if (id === "claude") return Boolean(process.env.ANTHROPIC_API_KEY?.trim() || openRouter);
  if (id === "gemini") return Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim() || openRouter);
  if (id === "google_overview" || id === "google_ai_mode" || id === "copilot") return serp;
  return false;
}

function official(id: string) {
  if (id === "chatgpt") return Boolean(process.env.OPENAI_API_KEY?.trim());
  if (id === "perplexity") return Boolean(process.env.PERPLEXITY_API_KEY?.trim());
  if (id === "claude") return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  if (id === "gemini") return Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim());
  return false;
}

async function ask(label: string, prompt: string): Promise<Hit> {
  if (label === "ChatGPT" && process.env.OPENAI_API_KEY?.trim()) return askOpenAI(prompt);
  if (label === "Perplexity" && process.env.PERPLEXITY_API_KEY?.trim()) return askPerplexity(prompt);
  if (label === "Claude" && process.env.ANTHROPIC_API_KEY?.trim()) return askAnthropic(prompt);
  if (label === "Gemini" && (process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim())) return askGemini(prompt);
  if (label === "Google AI Overviews") return askSerp("https://api.dataforseo.com/v3/serp/google/organic/live/advanced", prompt, "google-ai-overview");
  if (label === "Google AI Mode") return askSerp("https://api.dataforseo.com/v3/serp/google/ai_mode/live/advanced", prompt, "google-ai-mode");
  if (label === "Copilot Search (Bing)") return askSerp("https://api.dataforseo.com/v3/serp/bing/organic/live/advanced", prompt, "bing-copilot");
  const model =
    label === "Perplexity"
      ? "perplexity/sonar"
      : label === "Claude"
        ? "anthropic/claude-3.5-sonnet:online"
        : label === "Gemini"
          ? "google/gemini-2.0-flash-001:online"
          : "openai/gpt-4o-mini:online";
  return askOpenRouter(model, prompt);
}

async function askOpenAI(prompt: string): Promise<Hit> {
  const payload = await postJson("https://api.openai.com/v1/responses", { model: "gpt-4o-mini", tools: [{ type: "web_search" }], input: prompt }, {
    Authorization: `Bearer ${process.env.OPENAI_API_KEY!.trim()}`,
  });
  const output = Array.isArray(payload.output) ? payload.output : [];
  const texts: string[] = [];
  const citations: { url: string; title?: string }[] = [];
  for (const item of output) {
    for (const part of item.content ?? []) {
      if (typeof part.text === "string") texts.push(part.text);
      for (const note of part.annotations ?? []) {
        if (note.type === "url_citation" && note.url) citations.push({ url: note.url, title: note.title });
      }
    }
  }
  return { model: "gpt-4o-mini", answer: texts.join("\n").trim(), citations };
}

async function askGemini(prompt: string): Promise<Hit> {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  const payload = await postJson(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    { contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }] },
    {},
  );
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  const chunks = payload.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  return {
    model: "gemini-2.0-flash",
    answer: parts.map((part: { text?: string }) => part.text ?? "").join("\n").trim(),
    citations: chunks
      .map((chunk: { web?: { uri?: string; title?: string } }) => (chunk.web?.uri ? { url: chunk.web.uri, title: chunk.web.title } : null))
      .filter(Boolean) as { url: string; title?: string }[],
  };
}

async function askAnthropic(prompt: string): Promise<Hit> {
  const payload = await postJson(
    "https://api.anthropic.com/v1/messages",
    { model: "claude-sonnet-4-5", max_tokens: 1200, tools: [{ type: "web_search_20250305", name: "web_search" }], messages: [{ role: "user", content: prompt }] },
    { "x-api-key": process.env.ANTHROPIC_API_KEY!.trim(), "anthropic-version": "2023-06-01" },
  );
  const content = Array.isArray(payload.content) ? payload.content : [];
  const citations: { url: string; title?: string }[] = [];
  for (const part of content) for (const cite of part.citations ?? []) if (cite.url) citations.push({ url: cite.url, title: cite.title });
  return {
    model: "claude-sonnet-4-5",
    answer: content.filter((part: { type?: string }) => part.type === "text").map((part: { text?: string }) => part.text ?? "").join("\n").trim(),
    citations,
  };
}

async function askPerplexity(prompt: string): Promise<Hit> {
  const payload = await postJson(
    "https://api.perplexity.ai/chat/completions",
    { model: "sonar", messages: [{ role: "user", content: prompt }] },
    { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY!.trim()}` },
  );
  return {
    model: "sonar",
    answer: String(payload.choices?.[0]?.message?.content ?? ""),
    citations: (Array.isArray(payload.citations) ? payload.citations : []).map((url: string) => ({ url })),
  };
}

async function askOpenRouter(model: string, prompt: string): Promise<Hit> {
  const payload = await postJson(
    "https://openrouter.ai/api/v1/chat/completions",
    { model, messages: [{ role: "user", content: prompt }] },
    {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!.trim()}`,
      "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
      "X-Title": "Keyword Ninja",
    },
  );
  const citations = (Array.isArray(payload.citations) ? payload.citations : [])
    .map((item: string | { url?: string; title?: string }) => (typeof item === "string" ? { url: item } : item.url ? { url: item.url, title: item.title } : null))
    .filter(Boolean) as { url: string; title?: string }[];
  return { model, answer: String(payload.choices?.[0]?.message?.content ?? ""), citations };
}

async function askSerp(url: string, prompt: string, model: string): Promise<Hit> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) throw new Error("DataForSEO is not set on Convex.");
  const payload = await postJson(
    url,
    [{ keyword: prompt.replace(/\s+/g, " ").trim().slice(0, 180), location_code: 2840, language_code: "en", device: "desktop" }],
    { Authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}` },
  );
  const items = payload.tasks?.[0]?.result?.[0]?.items ?? [];
  const block = items.find((item: { type?: string }) => item.type === "ai_overview");
  const answer = String(block?.markdown || "") || (block?.items ?? []).map((item: { text?: string }) => item.text || "").filter(Boolean).join("\n");
  if (!answer.trim()) throw new Error("That platform did not return an AI summary for this search.");
  const citations = (block?.references ?? [])
    .filter((item: { url?: string }) => item.url)
    .map((item: { url: string; title?: string }) => ({ url: item.url, title: item.title }));
  return { model, answer, citations };
}

async function extract(
  answers: { answerId: Id<"checkAnswers">; provider: string; promptId: Id<"prompts">; answer: string }[],
  customer: string,
  competitors: string[],
  aliases: { alias: string; canonical: string }[],
) {
  const read = await readMentions(answers, customer, competitors);
  if (read.length) return read;
  const names = [...new Set([customer, ...competitors, ...aliases.map((item) => item.alias), ...aliases.map((item) => item.canonical)])];
  const rows = [];
  for (const answer of answers) {
    const hay = answer.answer.toLowerCase();
    for (const name of names) {
      if (name.length < 2 || !hay.includes(name.toLowerCase())) continue;
      const canonical = aliases.find((item) => item.alias.toLowerCase() === name.toLowerCase())?.canonical || name;
      const role = canonical.toLowerCase() === customer.toLowerCase() || name.toLowerCase() === customer.toLowerCase()
        ? "customer" as const
        : competitors.some((item) => item.toLowerCase() === canonical.toLowerCase() || item.toLowerCase() === name.toLowerCase())
          ? "competitor" as const
          : "other" as const;
      rows.push({
        answerId: answer.answerId,
        promptId: answer.promptId,
        provider: answer.provider,
        name: canonical,
        normalized: canonical.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
        role,
        recommended: false,
        sentiment: "neutral" as const,
        context: "",
        kind: "mention",
        features: [] as string[],
      });
    }
  }
  return rows;
}

async function readMentions(
  answers: { answerId: Id<"checkAnswers">; provider: string; promptId: Id<"prompts">; answer: string }[],
  customer: string,
  competitors: string[],
) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) return [];
  const packed = answers.map((item, index) => `[${index}] ${item.answer.slice(0, 1600)}`).join("\n\n");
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
              'Extract companies and products named in each answer. Return JSON {"mentions":[{"index":0,"name":"","recommended":false,"position":1,"sentiment":"neutral","context":""}]}. sentiment is positive, neutral, or negative.',
          },
          { role: "user", content: packed },
        ],
      },
      { Authorization: `Bearer ${key}`, "HTTP-Referer": "https://ai-keywords-mu.vercel.app", "X-Title": "Keyword Ninja" },
    );
    const content = String(payload.choices?.[0]?.message?.content ?? "");
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    const parsed = JSON.parse(content.slice(start, end + 1)) as {
      mentions?: Array<{ index?: number; name?: string; recommended?: boolean; position?: number; sentiment?: string; context?: string }>;
    };
    const rows = [];
    for (const item of parsed.mentions ?? []) {
      const source = answers[Number(item.index)];
      const name = String(item.name ?? "").replace(/\s+/g, " ").trim();
      if (!source || name.length < 2) continue;
      const sentiment: "positive" | "neutral" | "negative" =
        item.sentiment === "positive" || item.sentiment === "negative" ? item.sentiment : "neutral";
      const role = name.toLowerCase() === customer.toLowerCase()
        ? "customer" as const
        : competitors.some((competitor) => competitor.toLowerCase() === name.toLowerCase())
          ? "competitor" as const
          : "other" as const;
      rows.push({
        answerId: source.answerId,
        promptId: source.promptId,
        provider: source.provider,
        name,
        normalized: name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
        role,
        recommended: Boolean(item.recommended),
        ...(typeof item.position === "number" ? { position: item.position } : {}),
        sentiment,
        context: String(item.context ?? "").slice(0, 280),
        kind: "mention",
        features: [] as string[],
      });
    }
    return rows;
  } catch {
    return [];
  }
}

async function postJson(url: string, body: unknown, headers: Record<string, string>) {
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
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return text ? JSON.parse(text) : {};
  } finally {
    clearTimeout(timer);
  }
}
