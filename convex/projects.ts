import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { lines, requireProject, requireUserId } from "./guard";

const audience = v.object({
  title: v.string(),
  description: v.string(),
});

const competitor = v.object({
  name: v.string(),
  domain: v.string(),
});

export const getOwned = internalQuery({
  args: { projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    return await requireProject(ctx, args.projectId, args.userId);
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(8);
  },
});

export const get = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await requireProject(ctx, args.projectId, userId);
  },
});

export const saveReferral = mutation({
  args: { projectId: v.id("projects"), source: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    await ctx.db.patch(args.projectId, {
      referral: args.source?.replace(/\s+/g, " ").trim() || "skipped",
      step: "describe",
      updatedAt: Date.now(),
    });
  },
});

export const addTopic = mutation({
  args: { projectId: v.id("projects"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const name = args.name.replace(/\s+/g, " ").trim();
    if (name.length < 2) throw new Error("Name the topic.");
    const topics = project.customTopics ?? [];
    if (topics.some((item) => item.toLowerCase() === name.toLowerCase())) return;
    await ctx.db.patch(args.projectId, {
      customTopics: [...topics, name].slice(0, 24),
      updatedAt: Date.now(),
    });
  },
});

export const removeTopic = mutation({
  args: { projectId: v.id("projects"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    await ctx.db.patch(args.projectId, {
      customTopics: (project.customTopics ?? []).filter((item) => item !== args.name),
      updatedAt: Date.now(),
    });
  },
});

export const saveDescribe = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.string(),
    description: v.string(),
    features: v.array(v.string()),
    valueProposition: v.string(),
    industry: v.string(),
    keywords: v.array(v.string()),
    locale: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const name = args.name.trim();
    const description = args.description.trim();
    if (name.length < 2) throw new Error("Add a company name.");
    if (description.length < 20) throw new Error("Add a longer description.");
    await ctx.db.patch(args.projectId, {
      name,
      description,
      features: lines(args.features),
      valueProposition: args.valueProposition.trim(),
      industry: args.industry.trim(),
      keywords: lines(args.keywords),
      locale: args.locale.trim() || "United States, English",
      step: "market",
      updatedAt: Date.now(),
    });
  },
});

export const saveMarket = mutation({
  args: {
    projectId: v.id("projects"),
    audiences: v.array(audience),
    competitors: v.array(competitor),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const audiences = args.audiences
      .map((item) => ({
        title: item.title.replace(/\s+/g, " ").trim(),
        description: item.description.replace(/\s+/g, " ").trim(),
      }))
      .filter((item) => item.title && item.description)
      .slice(0, 5);
    const competitors = args.competitors
      .map((item) => ({
        name: item.name.replace(/\s+/g, " ").trim(),
        domain: item.domain.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].trim(),
      }))
      .filter((item) => item.name)
      .slice(0, 8);
    await ctx.db.patch(args.projectId, {
      audiences,
      competitors,
      step: "prompts",
      updatedAt: Date.now(),
    });
  },
});

export const addCompetitor = mutation({
  args: { projectId: v.id("projects"), name: v.string(), domain: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const name = args.name.replace(/\s+/g, " ").trim();
    if (name.length < 2) throw new Error("Name the competitor.");
    if (project.competitors.some((item) => item.name.toLowerCase() === name.toLowerCase())) return;
    if (project.competitors.length >= 8) throw new Error("You can track 8 competitors.");
    await ctx.db.patch(args.projectId, {
      competitors: [
        ...project.competitors,
        {
          name,
          domain: (args.domain ?? "").replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].trim(),
        },
      ],
      updatedAt: Date.now(),
    });
  },
});

export const openPaywall = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    await ctx.db.patch(args.projectId, { step: "paywall", updatedAt: Date.now() });
  },
});

export const markReady = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    await ctx.db.patch(args.projectId, { step: "ready", updatedAt: Date.now() });
  },
});

export const upsertIntake = internalMutation({
  args: {
    userId: v.id("users"),
    website: v.string(),
    domain: v.string(),
    name: v.string(),
    description: v.string(),
    features: v.array(v.string()),
    valueProposition: v.string(),
    industry: v.string(),
    keywords: v.array(v.string()),
    audiences: v.array(audience),
    competitors: v.array(competitor),
    logoUrl: v.optional(v.string()),
    notes: v.array(v.string()),
  },
  returns: v.id("projects"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("projects")
      .withIndex("by_user_domain", (q) =>
        q.eq("userId", args.userId).eq("domain", args.domain),
      )
      .unique();
    const fields = {
      website: args.website,
      name: args.name,
      description: args.description,
      features: lines(args.features),
      valueProposition: args.valueProposition,
      industry: args.industry,
      keywords: lines(args.keywords),
      audiences: args.audiences.slice(0, 5),
      competitors: args.competitors.slice(0, 8),
      logoUrl: args.logoUrl,
      notes: args.notes.slice(0, 8),
      locale: existing?.locale || "United States, English",
      updatedAt: Date.now(),
    };
    if (existing) {
      const step =
        !existing.referral && existing.step === "describe" ? ("referral" as const) : existing.step;
      await ctx.db.patch(existing._id, { ...fields, step });
      return existing._id;
    }
    return await ctx.db.insert("projects", {
      userId: args.userId,
      domain: args.domain,
      step: "referral",
      ...fields,
    });
  },
});

export const saveScan = mutation({
  args: {
    projectId: v.id("projects"),
    every: v.union(v.literal("day"), v.literal("week"), v.literal("month")),
    providers: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const providers = [...new Set(args.providers.map((item) => item.trim()).filter(Boolean))].slice(0, 7);
    if (!providers.length) throw new Error("Choose at least one platform.");
    const days = args.every === "day" ? 1 : args.every === "week" ? 7 : 30;
    const first = !project.scanEvery;
    await ctx.db.patch(args.projectId, {
      scanEvery: args.every,
      scanProviders: providers,
      nextScanAt: Date.now() + days * 24 * 60 * 60 * 1000,
      updatedAt: Date.now(),
    });
    if (first) await ctx.scheduler.runAfter(0, internal.scan.startInternal, { projectId: args.projectId });
  },
});
