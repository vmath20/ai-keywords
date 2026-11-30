"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { requireUserId } from "./guard";
import { CATEGORIES, INTENTS, normalizeQuestion, type IntentValue } from "./taxonomy";

type Draft = {
  question: string;
  category: string;
  intent: IntentValue;
  difficulty: number;
  competitors: string[];
  priority: number;
  monitored: boolean;
};

const intentValues = new Set(INTENTS.map((item) => item.value));

function clamp(value: unknown) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return 50;
  return Math.max(1, Math.min(100, number));
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function parseBatch(raw: string, allowedCompetitors: string[]): Draft[] {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < start) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return [];
  }
  const rows = Array.isArray(asRecord(parsed).prompts) ? (asRecord(parsed).prompts as unknown[]) : [];
  const drafts: Draft[] = [];
  for (const item of rows) {
    const row = asRecord(item);
    const question = String(row.question ?? "").replace(/\s+/g, " ").trim();
    const category = String(row.category ?? "").trim();
    const intent = String(row.intent ?? "").trim() as IntentValue;
    if (question.length < 12 || question.length > 180) continue;
    if (!question.endsWith("?")) continue;
    if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) continue;
    if (!intentValues.has(intent)) continue;
    const competitors = (Array.isArray(row.competitors) ? row.competitors : [])
      .map((name) => String(name).trim())
      .filter((name) => allowedCompetitors.some((known) => known.toLowerCase() === name.toLowerCase()))
      .slice(0, 3);
    const priority = clamp(row.priority);
    drafts.push({
      question,
      category,
      intent,
      difficulty: clamp(row.difficulty),
      competitors,
      priority,
      monitored: priority >= 55,
    });
  }
  return drafts;
}

async function ask(system: string, user: string) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) throw new Error("OPENROUTER_API_KEY is not set on the Convex deployment.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40_000);
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
        "X-Title": "Keyword Ninja",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
        temperature: 0.5,
        response_format: { type: "json_object" },
        max_tokens: 2800,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    });
    const payload = await response.json();
    if (!response.ok) throw new Error("The prompt model request failed.");
    return String(payload.choices?.[0]?.message?.content ?? "");
  } finally {
    clearTimeout(timer);
  }
}

export const writePrompts = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await ctx.runQuery(internal.projects.getOwned, {
      projectId: args.projectId,
      userId,
    });
    const competitorNames = project.competitors.map((item) => item.name);
    const system = [
      "Write questions a real buyer would type into ChatGPT, Gemini, or Perplexity.",
      "They must sound like a person, not an SEO keyword and not a headline.",
      "Every question is about this specific product category. No generic AI marketing.",
      "Return JSON only: {\"prompts\":[{\"question\":\"\",\"category\":\"\",\"intent\":\"\",\"difficulty\":1,\"competitors\":[],\"priority\":1}]}",
      `category must be one of: ${CATEGORIES.join(" | ")}`,
      "intent must be one of: pain | exploring | ready | comparing | brand",
      "difficulty and priority are integers from 1 to 100.",
      "competitors may only use names from the list given, or be empty.",
      "Do not repeat the same question with different wording.",
    ].join(" ");
    const brief = [
      `Company: ${project.name}`,
      `Website: ${project.website}`,
      `Industry: ${project.industry}`,
      `Description: ${project.description}`,
      `Value: ${project.valueProposition}`,
      `Features: ${project.features.join("; ")}`,
      `Keywords: ${project.keywords.join(", ")}`,
      `Audiences: ${project.audiences.map((item) => `${item.title}: ${item.description}`).join(" | ")}`,
      `Competitors: ${competitorNames.join(", ") || "none confirmed"}`,
    ].join("\n");

    const seen = new Set<string>();
    const prompts: Draft[] = [];
    const notes: string[] = [];
    const batches = [
      CATEGORIES.slice(0, 4),
      CATEGORIES.slice(4, 7),
      CATEGORIES.slice(7),
      CATEGORIES,
    ];
    for (const [index, categories] of batches.entries()) {
      const want = index === 3 ? 20 : 28;
      const user = `${brief}\n\nWrite ${want} questions. Use only these categories: ${categories.join(", ")}.`;
      let content = "";
      try {
        content = await ask(system, user);
      } catch {
        notes.push(`Batch ${index + 1} failed.`);
        continue;
      }
      let parsed = parseBatch(content, competitorNames);
      if (parsed.length < 8) {
        try {
          content = await ask(system, `${user}\nThe last answer was not valid JSON. Return only the JSON object.`);
          parsed = parseBatch(content, competitorNames);
        } catch {
          notes.push(`Batch ${index + 1} was not valid JSON.`);
        }
      }
      for (const row of parsed) {
        const key = normalizeQuestion(row.question);
        if (seen.has(key)) continue;
        seen.add(key);
        prompts.push(row);
      }
    }
    if (prompts.length < 40) {
      throw new Error(`Only ${prompts.length} valid questions came back. Try again.`);
    }
    prompts.sort((a, b) => b.priority - a.priority);
    const kept = prompts.slice(0, 50);
    notes.unshift(`${kept.length} questions saved. ${kept.filter((row) => row.monitored).length} start monitored.`);
    await ctx.runMutation(internal.prompts.replaceAll, {
      projectId: args.projectId,
      userId,
      prompts: kept,
      notes,
    });
    return { count: kept.length };
  },
});

export const suggestMore = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<{ added: number }> => {
    const userId = await requireUserId(ctx);
    const project = await ctx.runQuery(internal.projects.getOwned, { projectId: args.projectId, userId });
    const existing = await ctx.runQuery(internal.prompts.inventory, { projectId: args.projectId, userId });
    const room = 50 - existing.count;
    if (room <= 0) throw new Error("50 prompts is the maximum. Remove one to add another.");
    const competitorNames = project.competitors.map((item) => item.name);
    const system = [
      "Write new buyer questions for this product. Do not repeat questions already listed.",
      "Return JSON only: {\"prompts\":[{\"question\":\"\",\"category\":\"\",\"intent\":\"\",\"difficulty\":50,\"competitors\":[],\"priority\":50}]}",
      `category must be one of: ${CATEGORIES.join(" | ")}`,
      "intent must be one of: pain | exploring | ready | comparing | brand",
    ].join(" ");
    const user = [
      `Company: ${project.name}`,
      `Description: ${project.description}`,
      `Competitors: ${competitorNames.join(", ") || "none"}`,
      `Already asked: ${existing.questions.slice(0, 50).join(" | ") || "none"}`,
      `Write ${Math.min(room, 12)} new questions.`,
    ].join("\n");
    const content = await ask(system, user);
    const drafts = parseBatch(content, competitorNames).slice(0, room);
    const added = await ctx.runMutation(internal.prompts.insertMany, { projectId: args.projectId, userId, prompts: drafts });
    return { added };
  },
});
