import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { intent, step } from "./validators";

export default defineSchema({
  users: defineTable({
    googleId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
  }).index("by_google", ["googleId"]),

  projects: defineTable({
    userId: v.id("users"),
    website: v.string(),
    domain: v.string(),
    name: v.string(),
    description: v.string(),
    features: v.array(v.string()),
    valueProposition: v.string(),
    industry: v.string(),
    keywords: v.array(v.string()),
    audiences: v.array(
      v.object({
        title: v.string(),
        description: v.string(),
      }),
    ),
    competitors: v.array(
      v.object({
        name: v.string(),
        domain: v.string(),
      }),
    ),
    logoUrl: v.optional(v.string()),
    locale: v.string(),
    referral: v.optional(v.string()),
    customTopics: v.optional(v.array(v.string())),
    scanEvery: v.optional(v.union(v.literal("day"), v.literal("week"), v.literal("month"))),
    scanProviders: v.optional(v.array(v.string())),
    nextScanAt: v.optional(v.number()),
    step,
    notes: v.array(v.string()),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_domain", ["userId", "domain"]),

  brandLogos: defineTable({
    domain: v.string(),
    logoUrl: v.optional(v.string()),
    name: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_domain", ["domain"]),

  scanJobs: defineTable({
    runId: v.id("checkRuns"),
    projectId: v.id("projects"),
    promptId: v.id("prompts"),
    provider: v.string(),
    question: v.string(),
    status: v.union(v.literal("pending"), v.literal("done"), v.literal("error")),
  }).index("by_run", ["runId"]),

  checkRuns: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    status: v.union(v.literal("running"), v.literal("done"), v.literal("error")),
    startedAt: v.number(),
    finishedAt: v.optional(v.number()),
    promptIds: v.array(v.id("prompts")),
    providers: v.array(v.string()),
    error: v.optional(v.string()),
  }).index("by_project", ["projectId"]),

  checkAnswers: defineTable({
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
    createdAt: v.number(),
    citations: v.array(v.object({ url: v.string(), title: v.optional(v.string()) })),
  }).index("by_run", ["runId"]),

  checkMentions: defineTable({
    runId: v.id("checkRuns"),
    answerId: v.id("checkAnswers"),
    projectId: v.id("projects"),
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
  })
    .index("by_run", ["runId"])
    .index("by_project", ["projectId"]),

  brandAliases: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    canonical: v.string(),
    alias: v.string(),
    normalized: v.string(),
  }).index("by_project", ["projectId"]),

  searchConnections: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    siteUrl: v.string(),
    refreshToken: v.optional(v.string()),
    accessToken: v.optional(v.string()),
    accessExpiresAt: v.optional(v.number()),
    connectedAt: v.number(),
    provider: v.optional(v.union(v.literal("google"), v.literal("composio"))),
    connectedAccountId: v.optional(v.string()),
    sites: v.optional(v.array(v.string())),
  }).index("by_project", ["projectId"]),

  gscStates: defineTable({
    state: v.string(),
    projectId: v.id("projects"),
    userId: v.id("users"),
    createdAt: v.number(),
  }).index("by_state", ["state"]),

  searchRows: defineTable({
    projectId: v.id("projects"),
    kind: v.union(v.literal("query"), v.literal("page")),
    label: v.string(),
    clicks: v.number(),
    impressions: v.number(),
    position: v.number(),
    updatedAt: v.number(),
  }).index("by_project_kind", ["projectId", "kind"]),

  sitePages: defineTable({
    projectId: v.id("projects"),
    path: v.string(),
    source: v.union(v.literal("sitemap"), v.literal("crawl"), v.literal("citation"), v.literal("shipped")),
    updatedAt: v.number(),
  }).index("by_project", ["projectId"]),

  keywordStats: defineTable({
    projectId: v.id("projects"),
    keyword: v.string(),
    volume: v.optional(v.number()),
    difficulty: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_project", ["projectId"]),

  redditRuns: defineTable({
    userId: v.id("users"),
    domain: v.string(),
    name: v.string(),
    summary: v.string(),
    users: v.array(v.string()),
    queries: v.array(v.string()),
    features: v.optional(v.array(v.string())),
    communities: v.array(
      v.object({
        name: v.string(),
        why: v.string(),
        mentions: v.number(),
      }),
    ),
    posts: v.array(
      v.object({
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
      }),
    ),
    comments: v.array(
      v.object({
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
      }),
    ),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  redditSettings: defineTable({
    userId: v.id("users"),
    rules: v.string(),
    keywords: v.array(v.string()),
    spentMicro: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  redditContexts: defineTable({
    userId: v.id("users"),
    domain: v.string(),
    name: v.string(),
    summary: v.string(),
    features: v.array(v.string()),
    rules: v.optional(v.string()),
    keywords: v.optional(v.array(v.string())),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_domain", ["userId", "domain"]),

  prompts: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    question: v.string(),
    category: v.string(),
    intent,
    difficulty: v.number(),
    competitors: v.array(v.string()),
    priority: v.number(),
    monitored: v.boolean(),
  }).index("by_project", ["projectId"]),
});
