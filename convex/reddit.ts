import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUserId } from "./guard";

const community = v.object({
  name: v.string(),
  why: v.string(),
  mentions: v.number(),
});

const post = v.object({
  id: v.string(),
  title: v.string(),
  url: v.string(),
  subreddit: v.string(),
  author: v.union(v.string(), v.null()),
  score: v.union(v.number(), v.null()),
  comments: v.union(v.number(), v.null()),
  query: v.string(),
  excerpt: v.optional(v.string()),
  draft: v.optional(v.string()),
});

const comment = v.object({
  id: v.string(),
  excerpt: v.string(),
  url: v.string(),
  subreddit: v.string(),
  postTitle: v.string(),
  postExcerpt: v.optional(v.string()),
  author: v.union(v.string(), v.null()),
  votes: v.union(v.number(), v.null()),
  query: v.string(),
  draft: v.optional(v.string()),
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const runs = await ctx.db
      .query("redditRuns")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(200);
    const seen = new Set<string>();
    const rows: Array<{
      id: (typeof runs)[number]["_id"];
      domain: string;
      name: string;
      createdAt: number;
      communities: number;
      posts: number;
      comments: number;
    }> = [];
    for (const run of runs) {
      const key = run.domain.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({
        id: run._id,
        domain: run.domain,
        name: run.name,
        createdAt: run.createdAt,
        communities: run.communities.length,
        posts: run.posts.length,
        comments: run.comments.length,
      });
    }
    return rows;
  },
});

export const remove = mutation({
  args: { runId: v.id("redditRuns") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const run = await ctx.db.get(args.runId);
    if (!run || run.userId !== userId) throw new ConvexError("That lookup is not in this account.");
    await ctx.db.delete(args.runId);
  },
});

export const get = query({
  args: { runId: v.id("redditRuns") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const run = await ctx.db.get(args.runId);
    if (!run || run.userId !== userId) return null;
    return run;
  },
});

export const save = mutation({
  args: {
    domain: v.string(),
    name: v.string(),
    summary: v.string(),
    users: v.array(v.string()),
    queries: v.array(v.string()),
    features: v.optional(v.array(v.string())),
    communities: v.array(community),
    posts: v.array(post),
    comments: v.array(comment),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const features = (args.features ?? []).slice(0, 8);
    const runId = await ctx.db.insert("redditRuns", {
      userId,
      domain: args.domain,
      name: args.name,
      summary: args.summary,
      users: args.users.slice(0, 12),
      queries: args.queries.slice(0, 12),
      features,
      communities: args.communities.slice(0, 100),
      posts: args.posts.slice(0, 100),
      comments: args.comments.slice(0, 100),
      createdAt: Date.now(),
    });
    const existing = await ctx.db
      .query("redditContexts")
      .withIndex("by_user_domain", (q) => q.eq("userId", userId).eq("domain", args.domain))
      .unique();
    if (!existing) {
      await ctx.db.insert("redditContexts", {
        userId,
        domain: args.domain,
        name: args.name,
        summary: args.summary,
        features,
        rules: "",
        keywords: [],
        updatedAt: Date.now(),
      });
    }
    return runId;
  },
});

export const addCommunities = mutation({
  args: {
    runId: v.id("redditRuns"),
    communities: v.array(community),
    queries: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const run = await ctx.db.get(args.runId);
    if (!run || run.userId !== userId) return 0;
    const seen = new Set(run.communities.map((item) => item.name.toLowerCase()));
    const extra = [];
    for (const item of args.communities) {
      const name = item.name.trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      extra.push({
        name,
        why: item.why.replace(/\s+/g, " ").trim().slice(0, 240),
        mentions: item.mentions,
      });
    }
    const queries = [...run.queries];
    for (const query of args.queries ?? []) {
      const clean = query.replace(/\s+/g, " ").trim().slice(0, 80);
      if (clean.length < 3 || queries.some((item) => item.toLowerCase() === clean.toLowerCase())) continue;
      queries.push(clean);
    }
    const patch: { communities?: typeof run.communities; queries?: string[] } = {};
    if (extra.length) patch.communities = [...run.communities, ...extra].slice(0, 400);
    if (queries.length !== run.queries.length) patch.queries = queries.slice(0, 40);
    if (!patch.communities && !patch.queries) return 0;
    await ctx.db.patch(args.runId, patch);
    return extra.length;
  },
});

export const saveDraft = mutation({
  args: {
    runId: v.id("redditRuns"),
    kind: v.union(v.literal("post"), v.literal("comment")),
    id: v.string(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const run = await ctx.db.get(args.runId);
    if (!run || run.userId !== userId) return null;
    const text = args.text.replace(/\s+/g, " ").trim().slice(0, 500);
    if (!text) return null;
    if (args.kind === "post") {
      await ctx.db.patch(args.runId, {
        posts: run.posts.map((post) => (post.id === args.id ? { ...post, draft: text } : post)),
      });
    } else {
      await ctx.db.patch(args.runId, {
        comments: run.comments.map((comment) => (comment.id === args.id ? { ...comment, draft: text } : comment)),
      });
    }
    return text;
  },
});

export const settings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const row = await ctx.db
      .query("redditSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    return { rules: row?.rules ?? "", keywords: row?.keywords ?? [], spentMicro: row?.spentMicro ?? 0 };
  },
});

export const addSpend = mutation({
  args: { micro: v.number() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const micro = Math.round(args.micro);
    if (!Number.isFinite(micro) || micro <= 0 || micro > 5_000_000) return null;
    const existing = await ctx.db
      .query("redditSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) {
      const spentMicro = (existing.spentMicro ?? 0) + micro;
      await ctx.db.patch(existing._id, { spentMicro });
      return spentMicro;
    }
    return await ctx.db.insert("redditSettings", { userId, rules: "", keywords: [], spentMicro: micro });
  },
});

export const saveSettings = mutation({
  args: {
    rules: v.string(),
    keywords: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const rules = args.rules.replace(/\r\n/g, "\n").trim().slice(0, 1000);
    const keywords = [...new Set(args.keywords.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 8);
    const existing = await ctx.db
      .query("redditSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { rules, keywords });
      return existing._id;
    }
    return await ctx.db.insert("redditSettings", { userId, rules, keywords });
  },
});

export const contextFor = query({
  args: { domain: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const domain = args.domain.trim().toLowerCase();
    if (!domain) return null;
    const saved = await ctx.db
      .query("redditContexts")
      .withIndex("by_user_domain", (q) => q.eq("userId", userId).eq("domain", domain))
      .unique();
    if (saved) {
      return {
        name: saved.name,
        summary: saved.summary,
        features: saved.features,
        rules: saved.rules ?? "",
        keywords: saved.keywords ?? [],
        saved: true,
      };
    }
    const runs = await ctx.db
      .query("redditRuns")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(200);
    const run = runs.find((item) => item.domain.toLowerCase() === domain);
    if (!run) return null;
    return { name: run.name, summary: run.summary, features: run.features ?? [], rules: "", keywords: [], saved: false };
  },
});

export const saveContext = mutation({
  args: {
    domain: v.string(),
    name: v.string(),
    summary: v.string(),
    features: v.array(v.string()),
    rules: v.optional(v.string()),
    keywords: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const domain = args.domain.trim().toLowerCase();
    if (!domain) return null;
    const summary = args.summary.replace(/\s+/g, " ").trim().slice(0, 800);
    const features = args.features.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 8);
    const name = args.name.replace(/\s+/g, " ").trim().slice(0, 120);
    const existing = await ctx.db
      .query("redditContexts")
      .withIndex("by_user_domain", (q) => q.eq("userId", userId).eq("domain", domain))
      .unique();
    const rules = (args.rules === undefined ? existing?.rules ?? "" : args.rules).replace(/\r\n/g, "\n").trim().slice(0, 1000);
    const keywords = args.keywords === undefined
      ? existing?.keywords ?? []
      : [...new Set(args.keywords.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 8);
    const patch = { name, summary, features, rules, keywords, updatedAt: Date.now() };
    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }
    return await ctx.db.insert("redditContexts", { userId, domain, ...patch });
  },
});

export const removeWorkspace = mutation({
  args: { domain: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const domain = args.domain.trim().toLowerCase();
    if (!domain) return 0;
    const runs = await ctx.db
      .query("redditRuns")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    let removed = 0;
    for (const run of runs) {
      if (run.domain.toLowerCase() !== domain) continue;
      await ctx.db.delete(run._id);
      removed += 1;
    }
    const contexts = await ctx.db
      .query("redditContexts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    for (const row of contexts) {
      if (row.domain.toLowerCase() !== domain) continue;
      await ctx.db.delete(row._id);
      removed += 1;
    }
    return removed;
  },
});
