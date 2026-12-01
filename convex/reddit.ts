import { v } from "convex/values";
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
      .take(24);
    return runs.map((run) => ({
      id: run._id,
      domain: run.domain,
      name: run.name,
      createdAt: run.createdAt,
      communities: run.communities.length,
      posts: run.posts.length,
      comments: run.comments.length,
    }));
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
    communities: v.array(community),
    posts: v.array(post),
    comments: v.array(comment),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db.insert("redditRuns", {
      userId,
      domain: args.domain,
      name: args.name,
      summary: args.summary,
      users: args.users.slice(0, 12),
      queries: args.queries.slice(0, 12),
      communities: args.communities.slice(0, 100),
      posts: args.posts.slice(0, 100),
      comments: args.comments.slice(0, 100),
      createdAt: Date.now(),
    });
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
