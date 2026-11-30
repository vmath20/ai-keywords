import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { requireProject, requireUserId } from "./guard";
import { intent } from "./validators";

const promptDoc = v.object({
  question: v.string(),
  category: v.string(),
  intent,
  difficulty: v.number(),
  competitors: v.array(v.string()),
  priority: v.number(),
  monitored: v.boolean(),
});

export const inventory = internalQuery({
  args: { projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireProject(ctx, args.projectId, args.userId);
    const rows = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    return { count: rows.length, questions: rows.map((item) => item.question) };
  },
});

export const list = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    return await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
  },
});

export const replaceAll = internalMutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    prompts: v.array(promptDoc),
    notes: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    for (const row of existing) await ctx.db.delete(row._id);
    for (const row of args.prompts.slice(0, 120)) {
      await ctx.db.insert("prompts", {
        projectId: args.projectId,
        userId: args.userId,
        ...row,
      });
    }
    const project = await ctx.db.get(args.projectId);
    if (project) {
      await ctx.db.patch(args.projectId, {
        notes: args.notes.slice(0, 8),
        step: "prompts",
        updatedAt: Date.now(),
      });
    }
  },
});

export const update = mutation({
  args: {
    promptId: v.id("prompts"),
    question: v.optional(v.string()),
    category: v.optional(v.string()),
    intent: v.optional(intent),
    monitored: v.optional(v.boolean()),
    priority: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const row = await ctx.db.get(args.promptId);
    if (!row || row.userId !== userId) throw new Error("Prompt not found.");
    const question = args.question?.replace(/\s+/g, " ").trim();
    await ctx.db.patch(args.promptId, {
      ...(question ? { question } : {}),
      ...(args.category ? { category: args.category } : {}),
      ...(args.intent ? { intent: args.intent } : {}),
      ...(args.monitored !== undefined ? { monitored: args.monitored } : {}),
      ...(args.priority !== undefined
        ? { priority: Math.max(1, Math.min(100, Math.round(args.priority))) }
        : {}),
    });
  },
});

export const remove = mutation({
  args: { promptId: v.id("prompts") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const row = await ctx.db.get(args.promptId);
    if (!row || row.userId !== userId) throw new Error("Prompt not found.");
    await ctx.db.delete(args.promptId);
  },
});

export const removeCategory = mutation({
  args: { projectId: v.id("projects"), category: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const project = await requireProject(ctx, args.projectId, userId);
    const rows = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    for (const row of rows) {
      if (row.category === args.category) await ctx.db.delete(row._id);
    }
    await ctx.db.patch(args.projectId, {
      customTopics: (project.customTopics ?? []).filter((item) => item !== args.category),
      updatedAt: Date.now(),
    });
  },
});

export const insertMany = internalMutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    prompts: v.array(promptDoc),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    const seen = new Set(existing.map((item) => item.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()));
    let room = Math.max(0, 50 - existing.length);
    let added = 0;
    for (const row of args.prompts) {
      if (room <= 0) break;
      const key = row.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (seen.has(key)) continue;
      seen.add(key);
      await ctx.db.insert("prompts", { projectId: args.projectId, userId: args.userId, ...row, monitored: true });
      room -= 1;
      added += 1;
    }
    return added;
  },
});

export const add = mutation({
  args: {
    projectId: v.id("projects"),
    question: v.string(),
    category: v.string(),
    intent,
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const question = args.question.replace(/\s+/g, " ").trim();
    if (question.length < 12) throw new Error("Write a full question.");
    const count = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    if (count.length >= 50) throw new Error("50 prompts is the maximum. Remove one to add another.");
    return await ctx.db.insert("prompts", {
      projectId: args.projectId,
      userId,
      question,
      category: args.category,
      intent: args.intent,
      difficulty: 40,
      competitors: [],
      priority: 50,
      monitored: true,
    });
  },
});
