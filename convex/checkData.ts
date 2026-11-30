import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireProject, requireUserId } from "./guard";

const citation = v.object({ url: v.string(), title: v.optional(v.string()) });

export const promptsForCheck = internalQuery({
  args: { projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const project = await requireProject(ctx, args.projectId, args.userId);
    const prompts = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    const picked = [...prompts].sort((a, b) => {
      if (a.monitored !== b.monitored) return a.monitored ? -1 : 1;
      return b.priority - a.priority;
    }).slice(0, 10);
    const aliases = await ctx.db
      .query("brandAliases")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    return {
      name: project.name,
      competitors: project.competitors.map((item) => item.name),
      aliases: aliases.map((item) => ({ alias: item.alias, canonical: item.canonical })),
      prompts: picked.map((item) => ({ id: item._id, question: item.question })),
    };
  },
});

export const startRun = internalMutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    promptIds: v.array(v.id("prompts")),
    providers: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("checkRuns", {
      projectId: args.projectId,
      userId: args.userId,
      status: "running",
      startedAt: Date.now(),
      promptIds: args.promptIds,
      providers: args.providers,
    });
  },
});

export const saveAnswer = internalMutation({
  args: {
    runId: v.id("checkRuns"),
    projectId: v.id("projects"),
    promptId: v.id("prompts"),
    provider: v.string(),
    model: v.string(),
    promptText: v.string(),
    answer: v.string(),
    status: v.union(v.literal("ok"), v.literal("error")),
    error: v.optional(v.string()),
    latencyMs: v.number(),
    citations: v.array(citation),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("checkAnswers", { ...args, createdAt: Date.now() });
  },
});

const mention = v.object({
  answerId: v.id("checkAnswers"),
  promptId: v.id("prompts"),
  provider: v.string(),
  name: v.string(),
  normalized: v.string(),
  role: v.union(v.literal("customer"), v.literal("competitor"), v.literal("other")),
  recommended: v.boolean(),
  position: v.optional(v.number()),
  sentiment: v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative")),
  context: v.string(),
  kind: v.string(),
  features: v.array(v.string()),
});

export const saveMentions = internalMutation({
  args: {
    runId: v.id("checkRuns"),
    projectId: v.id("projects"),
    mentions: v.array(mention),
  },
  handler: async (ctx, args) => {
    for (const item of args.mentions) {
      await ctx.db.insert("checkMentions", {
        runId: args.runId,
        projectId: args.projectId,
        ...item,
      });
    }
  },
});

export const finishRun = internalMutation({
  args: {
    runId: v.id("checkRuns"),
    status: v.union(v.literal("done"), v.literal("error")),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.runId, {
      status: args.status,
      finishedAt: Date.now(),
      error: args.error,
    });
  },
});

export const latest = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const run = await ctx.db
      .query("checkRuns")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .first();
    if (!run) return null;
    if (run.status !== "done") {
      return {
        status: run.status,
        error: run.error ?? null,
        providers: run.providers,
        promptCount: run.promptIds.length,
        startedAt: run.startedAt,
        you: project.name,
        rows: [] as RankRow[],
      };
    }
    const aliases = await ctx.db
      .query("brandAliases")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    const mentions = await ctx.db
      .query("checkMentions")
      .withIndex("by_run", (q) => q.eq("runId", run._id))
      .collect();
    const total = Math.max(run.promptIds.length, 1);
    const grouped = new Map<string, { name: string; role: RankRow["role"]; prompts: Set<string> }>();
    for (const mention of mentions) {
      const key = canonicalKey(mention.normalized, aliases);
      const current = grouped.get(key) ?? {
        name: displayName(mention.name, key, aliases),
        role: mention.role,
        prompts: new Set<string>(),
      };
      if (mention.role === "customer") current.role = "customer";
      current.prompts.add(String(mention.promptId));
      grouped.set(key, current);
    }
    const customerKey = canonicalKey(normalizeName(project.name), aliases);
    if (!grouped.has(customerKey)) {
      grouped.set(customerKey, { name: project.name, role: "customer", prompts: new Set() });
    }
    const rows = [...grouped.values()].map((item) => ({
      name: item.name,
      role: item.role,
      rate: Math.round((item.prompts.size / total) * 100),
    }));
    const listed = rows
      .filter((item) => item.role !== "other")
      .sort((a, b) => b.rate - a.rate || a.name.localeCompare(b.name));
    const extras = rows
      .filter((item) => item.role === "other" && item.rate > 0)
      .sort((a, b) => b.rate - a.rate || a.name.localeCompare(b.name));
    return {
      status: run.status,
      error: run.error ?? null,
      providers: run.providers,
      promptCount: run.promptIds.length,
      startedAt: run.startedAt,
      you: project.name,
      rows: [...listed, ...extras],
    };
  },
});

type RankRow = { name: string; role: "customer" | "competitor" | "other"; rate: number };

export const listAliases = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const rows = await ctx.db
      .query("brandAliases")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    return rows.map((row) => ({ id: row._id, canonical: row.canonical, alias: row.alias }));
  },
});

export const saveAlias = mutation({
  args: { projectId: v.id("projects"), canonical: v.string(), alias: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const canonical = args.canonical.replace(/\s+/g, " ").trim();
    const alias = args.alias.replace(/\s+/g, " ").trim();
    if (canonical.length < 2 || alias.length < 2) throw new Error("Add both the company and the other spelling.");
    const normalized = normalizeName(alias);
    const existing = await ctx.db
      .query("brandAliases")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    if (existing.some((row) => row.normalized === normalized)) return;
    await ctx.db.insert("brandAliases", {
      projectId: args.projectId,
      userId,
      canonical,
      alias,
      normalized,
    });
  },
});

export const removeAlias = mutation({
  args: { projectId: v.id("projects"), aliasId: v.id("brandAliases") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const row = await ctx.db.get(args.aliasId);
    if (!row || row.projectId !== args.projectId) return;
    await ctx.db.delete(args.aliasId);
  },
});

export const metrics = query({
  args: {
    projectId: v.id("projects"),
    provider: v.optional(v.string()),
    category: v.optional(v.string()),
    from: v.optional(v.number()),
    to: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const [runs, prompts, aliases, mentions] = await Promise.all([
      ctx.db.query("checkRuns").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("prompts").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("brandAliases").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("checkMentions").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
    ]);
    const runIds = new Set(
      runs
        .filter((run) => run.status === "done")
        .filter((run) => args.from === undefined || run.startedAt >= args.from)
        .filter((run) => args.to === undefined || run.startedAt <= args.to)
        .map((run) => run._id),
    );
    const allowedPrompts = new Set(
      prompts.filter((item) => !args.category || item.category === args.category).map((item) => item._id),
    );
    const promptIds = new Set<string>();
    for (const run of runs) {
      if (!runIds.has(run._id)) continue;
      for (const promptId of run.promptIds) {
        if (allowedPrompts.has(promptId)) promptIds.add(String(promptId));
      }
    }
    const rows = mentions.filter(
      (item) =>
        runIds.has(item.runId) &&
        allowedPrompts.has(item.promptId) &&
        (!args.provider || item.provider === args.provider),
    );
    const total = Math.max(promptIds.size, 1);
    const score = (name: string) => {
      const key = canonicalKey(normalizeName(name), aliases);
      const mine = rows.filter((item) => canonicalKey(item.normalized, aliases) === key);
      const mentioned = new Set(mine.map((item) => String(item.promptId)));
      const recommended = mine.filter((item) => item.recommended);
      const recommendedPrompts = new Set(recommended.map((item) => String(item.promptId)));
      const positions = recommended
        .map((item) => item.position)
        .filter((value): value is number => typeof value === "number");
      const positive = recommended.filter((item) => item.sentiment === "positive");
      return {
        mentionRate: Math.round((mentioned.size / total) * 100),
        recommendationRate: Math.round((recommendedPrompts.size / total) * 100),
        averagePosition: positions.length
          ? Math.round((positions.reduce((sum, value) => sum + value, 0) / positions.length) * 10) / 10
          : null,
        positiveRecommendationRate: recommended.length ? Math.round((positive.length / recommended.length) * 100) : 0,
        mentions: mine.length,
      };
    };
    const mentionTotal = Math.max(rows.length, 1);
    const share = (name: string) => {
      const key = canonicalKey(normalizeName(name), aliases);
      const count = rows.filter((item) => canonicalKey(item.normalized, aliases) === key).length;
      return Math.round((count / mentionTotal) * 100);
    };
    const competitorKeys = new Set(
      project.competitors.map((item) => canonicalKey(normalizeName(item.name), aliases)),
    );
    const competitorPrompts = new Set(
      rows
        .filter((item) => competitorKeys.has(canonicalKey(item.normalized, aliases)) || item.role === "competitor")
        .map((item) => String(item.promptId)),
    );
    let citedAnswers = 0;
    let answersWithCitations = 0;
    const domain = project.domain.toLowerCase();
    for (const run of runs) {
      if (!runIds.has(run._id)) continue;
      const answers = await ctx.db
        .query("checkAnswers")
        .withIndex("by_run", (q) => q.eq("runId", run._id))
        .collect();
      for (const answer of answers) {
        if (args.provider && answer.provider !== args.provider) continue;
        if (!answer.citations.length) continue;
        answersWithCitations += 1;
        if (answer.citations.some((item) => item.url.toLowerCase().includes(domain))) citedAnswers += 1;
      }
    }
    const providerNames = [
      ...new Set(runs.filter((run) => runIds.has(run._id)).flatMap((run) => run.providers)),
    ];
    return {
      promptCount: promptIds.size,
      providers: providerNames,
      citationShare: answersWithCitations ? Math.round((citedAnswers / answersWithCitations) * 100) : 0,
      competitorMentionRate: Math.round((competitorPrompts.size / total) * 100),
      you: { name: project.name, ...score(project.name), shareOfVoice: share(project.name) },
      competitors: project.competitors.map((item) => ({
        name: item.name,
        ...score(item.name),
        shareOfVoice: share(item.name),
      })),
    };
  },
});

export const overview = query({
  args: {
    projectId: v.id("projects"),
    provider: v.optional(v.string()),
    category: v.optional(v.string()),
    from: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const [runs, prompts, aliases, mentions] = await Promise.all([
      ctx.db.query("checkRuns").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("prompts").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("brandAliases").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("checkMentions").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
    ]);
    const done = runs.filter(
      (run) => run.status === "done" && (args.from === undefined || run.startedAt >= args.from),
    );
    const runIds = new Set(done.map((run) => run._id));
    const answers = [];
    for (const run of done) {
      const batch = await ctx.db.query("checkAnswers").withIndex("by_run", (q) => q.eq("runId", run._id)).collect();
      answers.push(...batch);
    }
    const allowed = new Set(
      prompts.filter((item) => !args.category || item.category === args.category).map((item) => String(item._id)),
    );
    const visibleAnswers = answers.filter(
      (item) =>
        runIds.has(item.runId) &&
        allowed.has(String(item.promptId)) &&
        (!args.provider || item.provider === args.provider),
    );
    const visibleMentions = mentions.filter(
      (item) =>
        runIds.has(item.runId) &&
        allowed.has(String(item.promptId)) &&
        (!args.provider || item.provider === args.provider),
    );
    const domain = project.domain.toLowerCase();
    const promptIds = new Set(visibleAnswers.map((item) => String(item.promptId)));
    const youKey = canonicalKey(normalizeName(project.name), aliases);
    const grouped = new Map<string, { name: string; role: string; prompts: Set<string> }>();
    for (const mention of visibleMentions) {
      const key = canonicalKey(mention.normalized, aliases);
      const current = grouped.get(key) ?? { name: mention.name, role: mention.role, prompts: new Set<string>() };
      if (mention.role === "customer" || key === youKey) current.role = "customer";
      current.prompts.add(String(mention.promptId));
      grouped.set(key, current);
    }
    if (!grouped.has(youKey)) grouped.set(youKey, { name: project.name, role: "customer", prompts: new Set() });
    const chart = [...grouped.values()]
      .map((item) => ({
        name: item.name,
        role: item.role === "customer" ? "customer" : item.role === "competitor" ? "competitor" : "other",
        rate: promptIds.size ? Math.round((item.prompts.size / Math.max(promptIds.size, 1)) * 100) : 0,
      }))
      .filter((item) => item.role === "customer" || item.rate > 0)
      .sort((a, b) => b.rate - a.rate || a.name.localeCompare(b.name));
    const providers = [...new Set(visibleAnswers.map((item) => item.provider))].map((name) => {
      const rows = visibleAnswers.filter((item) => item.provider === name && item.status === "ok");
      const ids = new Set(rows.map((item) => String(item.promptId)));
      const mine = visibleMentions.filter(
        (item) => item.provider === name && canonicalKey(item.normalized, aliases) === youKey,
      );
      const cited = rows.filter((item) => item.citations.length);
      const hits = cited.filter((item) => item.citations.some((cite) => cite.url.toLowerCase().includes(domain)));
      const positions = mine.map((item) => item.position).filter((value): value is number => typeof value === "number");
      return {
        name,
        visibility: ids.size ? Math.round((new Set(mine.map((item) => String(item.promptId))).size / ids.size) * 100) : 0,
        citationShare: cited.length ? Math.round((hits.length / cited.length) * 100) : 0,
        averagePosition: positions.length
          ? Math.round((positions.reduce((sum, value) => sum + value, 0) / positions.length) * 10) / 10
          : null,
        answers: rows.length,
        active: rows.length > 0,
      };
    });
    const segments = [...new Set(prompts.map((item) => item.category))].map((name) => ({
      name,
      count: prompts.filter((item) => item.category === name).length,
    }));
    const topics = segments
      .filter((item) => !args.category || item.name === args.category)
      .map((segment) => {
        const ids = new Set(prompts.filter((item) => item.category === segment.name).map((item) => String(item._id)));
        const topicMentions = visibleMentions.filter((item) => ids.has(String(item.promptId)));
        const brands = new Map<string, { name: string; prompts: Set<string> }>();
        for (const mention of topicMentions) {
          const key = canonicalKey(mention.normalized, aliases);
          const current = brands.get(key) ?? { name: mention.name, prompts: new Set<string>() };
          current.prompts.add(String(mention.promptId));
          brands.set(key, current);
        }
        const ranked = [...brands.entries()]
          .map(([key, item]) => ({ key, name: key === youKey ? project.name : item.name, count: item.prompts.size }))
          .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
        const place = ranked.findIndex((item) => item.key === youKey);
        return {
          name: segment.name,
          promptCount: ids.size,
          youPlace: place >= 0 && (brands.get(youKey)?.prompts.size ?? 0) > 0 ? place + 1 : null,
          brands: ranked.filter((item) => item.count > 0).slice(0, 6).map((item) => item.name),
        };
      });
    const youMentions = visibleMentions.filter((item) => canonicalKey(item.normalized, aliases) === youKey);
    const youPrompts = new Set(youMentions.map((item) => String(item.promptId)));
    const cited = visibleAnswers.filter((item) => item.citations.length);
    const domainHits = cited.filter((item) => item.citations.some((cite) => cite.url.toLowerCase().includes(domain)));
    const positions = youMentions.map((item) => item.position).filter((value): value is number => typeof value === "number");
    return {
      answerCount: visibleAnswers.filter((item) => item.status === "ok").length,
      promptCount: promptIds.size || allowed.size,
      scannedAt: done.reduce((latest, run) => Math.max(latest, run.finishedAt ?? run.startedAt), 0) || null,
      youNamed: youPrompts.size,
      you: {
        mentionRate: promptIds.size ? Math.round((youPrompts.size / Math.max(promptIds.size, 1)) * 100) : 0,
        citationShare: cited.length ? Math.round((domainHits.length / cited.length) * 100) : 0,
        averagePosition: positions.length
          ? Math.round((positions.reduce((sum, value) => sum + value, 0) / positions.length) * 10) / 10
          : null,
      },
      chart: chart.slice(0, 7),
      providers,
      segments,
      topics,
    };
  },
});

export const library = query({
  args: {
    projectId: v.id("projects"),
    provider: v.optional(v.string()),
    category: v.optional(v.string()),
    from: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const [runs, prompts, aliases, mentions] = await Promise.all([
      ctx.db.query("checkRuns").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("prompts").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("brandAliases").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
      ctx.db.query("checkMentions").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect(),
    ]);
    const done = new Set(
      runs
        .filter((run) => run.status === "done" && (args.from === undefined || run.startedAt >= args.from))
        .map((run) => run._id),
    );
    const allowed = new Set(
      prompts.filter((item) => !args.category || item.category === args.category).map((item) => String(item._id)),
    );
    const promptCategory = new Map(prompts.map((item) => [String(item._id), item.category]));
    const youKey = canonicalKey(normalizeName(project.name), aliases);
    const byAnswer = new Map<string, typeof mentions>();
    for (const mention of mentions) {
      if (!done.has(mention.runId) || !allowed.has(String(mention.promptId))) continue;
      if (args.provider && mention.provider !== args.provider) continue;
      const key = String(mention.answerId);
      const list = byAnswer.get(key) ?? [];
      list.push(mention);
      byAnswer.set(key, list);
    }
    const answers = [];
    for (const runId of done) {
      const batch = await ctx.db.query("checkAnswers").withIndex("by_run", (q) => q.eq("runId", runId)).collect();
      for (const answer of batch) {
        if (answer.status !== "ok" || !allowed.has(String(answer.promptId))) continue;
        if (args.provider && answer.provider !== args.provider) continue;
        const rows = byAnswer.get(String(answer._id)) ?? [];
        const yours = rows.filter((item) => canonicalKey(item.normalized, aliases) === youKey);
        const competitors = [...new Set(rows.filter((item) => item.role === "competitor").map((item) => item.name))];
        const position = yours.map((item) => item.position).find((value): value is number => typeof value === "number") ?? null;
        answers.push({
          id: String(answer._id),
          createdAt: answer.createdAt,
          provider: answer.provider,
          category: promptCategory.get(String(answer.promptId)) ?? "",
          sentiment: sentimentOf(yours),
          position,
          question: answer.promptText,
          answer: answer.answer,
          competitors,
          youMentioned: yours.length > 0,
          citations: answer.citations
            .map((cite) => ({
              url: cite.url,
              title: cite.title ?? null,
              domain: hostOf(cite.url),
              path: pathOf(cite.url),
            }))
            .filter((cite) => cite.domain),
        });
      }
    }
    answers.sort((a, b) => b.createdAt - a.createdAt);
    return { answers: answers.slice(0, 200) };
  },
});

function sentimentOf(rows: { sentiment: "positive" | "neutral" | "negative" }[]) {
  if (!rows.length) return "unavailable" as const;
  const score = { positive: 0, neutral: 0, negative: 0 };
  for (const row of rows) score[row.sentiment] += 1;
  if (score.negative > 0 && score.negative >= score.positive && score.negative >= score.neutral) return "negative" as const;
  if (score.positive > 0 && score.positive >= score.neutral) return "positive" as const;
  return "neutral" as const;
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function pathOf(url: string) {
  try {
    const path = new URL(url).pathname || "/";
    return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  } catch {
    return "";
  }
}

function canonicalKey(
  normalized: string,
  aliases: { normalized: string; canonical: string }[],
) {
  const hit = aliases.find((item) => item.normalized === normalized);
  return hit ? normalizeName(hit.canonical) : normalized;
}

function displayName(
  fallback: string,
  key: string,
  aliases: { normalized: string; canonical: string }[],
) {
  const hit = aliases.find((item) => normalizeName(item.canonical) === key);
  return hit?.canonical || fallback;
}

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export type CheckPrompt = { id: Id<"prompts">; question: string };
