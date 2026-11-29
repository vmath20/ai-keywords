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
