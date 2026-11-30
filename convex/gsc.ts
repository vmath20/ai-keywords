import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { requireProject, requireUserId } from "./guard";

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

export const status = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const row = await ctx.db
      .query("searchConnections")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();
    if (!row) return { connected: false, siteUrl: null as string | null, provider: null as string | null, sites: [] as string[] };
    return {
      connected: true,
      siteUrl: row.siteUrl,
      provider: row.provider ?? "google",
      sites: row.sites ?? [row.siteUrl],
    };
  },
});

export const rows = query({
  args: { projectId: v.id("projects"), kind: v.union(v.literal("query"), v.literal("page")) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const list = await ctx.db
      .query("searchRows")
      .withIndex("by_project_kind", (q) => q.eq("projectId", args.projectId).eq("kind", args.kind))
      .take(50);
    return list
      .map((item) => ({
        label: item.label,
        clicks: item.clicks,
        impressions: item.impressions,
        position: item.position,
      }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
  },
});

export const keywordStats = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const list = await ctx.db
      .query("keywordStats")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(40);
    return list.map((item) => ({
      keyword: item.keyword,
      volume: item.volume ?? null,
      difficulty: item.difficulty ?? null,
    }));
  },
});

export const saveKeywords = mutation({
  args: {
    projectId: v.id("projects"),
    rows: v.array(
      v.object({
        keyword: v.string(),
        volume: v.optional(v.number()),
        difficulty: v.optional(v.number()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const existing = await ctx.db
      .query("keywordStats")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const row of existing) await ctx.db.delete(row._id);
    for (const row of args.rows.slice(0, 40)) {
      await ctx.db.insert("keywordStats", {
        projectId: args.projectId,
        keyword: row.keyword,
        volume: row.volume,
        difficulty: row.difficulty,
        updatedAt: Date.now(),
      });
    }
  },
});

export const saveComposioSnapshot = mutation({
  args: {
    projectId: v.id("projects"),
    siteUrl: v.string(),
    sites: v.array(v.string()),
    connectedAccountId: v.optional(v.string()),
    queries: v.array(v.object({ label: v.string(), clicks: v.number(), impressions: v.number(), position: v.number() })),
    pages: v.array(v.object({ label: v.string(), clicks: v.number(), impressions: v.number(), position: v.number() })),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const existing = await ctx.db
      .query("searchConnections")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();
    const fields = {
      siteUrl: args.siteUrl,
      sites: args.sites.slice(0, 30),
      provider: "composio" as const,
      connectedAccountId: args.connectedAccountId,
      connectedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, fields);
    else {
      await ctx.db.insert("searchConnections", {
        projectId: args.projectId,
        userId,
        ...fields,
      });
    }
    const replace = async (kind: "query" | "page", rows: typeof args.queries) => {
      const current = await ctx.db
        .query("searchRows")
        .withIndex("by_project_kind", (q) => q.eq("projectId", args.projectId).eq("kind", kind))
        .collect();
      for (const row of current) await ctx.db.delete(row._id);
      for (const row of rows.slice(0, 50)) {
        await ctx.db.insert("searchRows", { projectId: args.projectId, kind, ...row, updatedAt: Date.now() });
      }
    };
    await replace("query", args.queries);
    await replace("page", args.pages);
  },
});

export const saveState = internalMutation({
  args: { state: v.string(), projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.insert("gscStates", { ...args, createdAt: Date.now() });
  },
});

export const readState = internalQuery({
  args: { state: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("gscStates")
      .withIndex("by_state", (q) => q.eq("state", args.state))
      .unique();
  },
});

export const deleteState = internalMutation({
  args: { state: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db.query("gscStates").withIndex("by_state", (q) => q.eq("state", args.state)).unique();
    if (row) await ctx.db.delete(row._id);
  },
});

export const projectDomain = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    return project ? { domain: project.domain } : null;
  },
});

export const saveConnection = internalMutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    siteUrl: v.string(),
    refreshToken: v.string(),
    accessToken: v.string(),
    accessExpiresAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("searchConnections")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();
    const fields = {
      siteUrl: args.siteUrl,
      refreshToken: args.refreshToken || existing?.refreshToken || "",
      accessToken: args.accessToken,
      accessExpiresAt: args.accessExpiresAt,
      connectedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, fields);
    else {
      await ctx.db.insert("searchConnections", {
        projectId: args.projectId,
        userId: args.userId,
        ...fields,
      });
    }
  },
});

export const replaceRows = internalMutation({
  args: {
    projectId: v.id("projects"),
    kind: v.union(v.literal("query"), v.literal("page")),
    rows: v.array(v.object({ label: v.string(), clicks: v.number(), impressions: v.number(), position: v.number() })),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("searchRows")
      .withIndex("by_project_kind", (q) => q.eq("projectId", args.projectId).eq("kind", args.kind))
      .collect();
    for (const row of existing) await ctx.db.delete(row._id);
    for (const row of args.rows.slice(0, 50)) {
      await ctx.db.insert("searchRows", { projectId: args.projectId, kind: args.kind, ...row, updatedAt: Date.now() });
    }
  },
});

export const begin = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<string> => {
    const userId = await requireUserId(ctx);
    const state = crypto.randomUUID();
    await ctx.runMutation(internal.gsc.saveState, { state, projectId: args.projectId, userId });
    const redirect = `${process.env.CONVEX_SITE_URL}/gsc/callback`;
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", process.env.AUTH_GOOGLE_CLIENT_ID ?? "");
    url.searchParams.set("redirect_uri", redirect);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", SCOPE);
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("state", state);
    return url.toString();
  },
});

export const pull = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const connection = await ctx.runQuery(internal.gsc.connectionFor, { projectId: args.projectId, userId });
    if (!connection) throw new Error("Connect Google Search Console first.");
    const access = await freshAccess(connection);
    const end = new Date();
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    const range = { startDate: stamp(start), endDate: stamp(end) };
    const queries = await analytics(access, connection.siteUrl, { ...range, dimensions: ["query"], rowLimit: 50 });
    const pages = await analytics(access, connection.siteUrl, { ...range, dimensions: ["page"], rowLimit: 25 });
    await ctx.runMutation(internal.gsc.replaceRows, { projectId: args.projectId, kind: "query", rows: queries });
    await ctx.runMutation(internal.gsc.replaceRows, { projectId: args.projectId, kind: "page", rows: pages });
  },
});

export const connectionFor = internalQuery({
  args: { projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== args.userId) return null;
    const row = await ctx.db
      .query("searchConnections")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();
    if (!row?.refreshToken || row.provider === "composio") return null;
    return {
      id: row._id,
      siteUrl: row.siteUrl,
      refreshToken: row.refreshToken,
      accessToken: row.accessToken ?? "",
      accessExpiresAt: row.accessExpiresAt ?? 0,
    };
  },
});

async function freshAccess(connection: { refreshToken: string; accessToken: string; accessExpiresAt: number }) {
  if (connection.accessToken && connection.accessExpiresAt > Date.now() + 60_000) return connection.accessToken;
  const body = new URLSearchParams({
    client_id: process.env.AUTH_GOOGLE_CLIENT_ID ?? "",
    client_secret: process.env.AUTH_GOOGLE_CLIENT_SECRET ?? "",
    refresh_token: connection.refreshToken,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new Error("Google Search Console needs to be connected again.");
  const token = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!token.access_token) throw new Error("Google Search Console needs to be connected again.");
  return token.access_token;
}

async function analytics(
  access: string,
  siteUrl: string,
  body: { startDate: string; endDate: string; dimensions: string[]; rowLimit: number },
) {
  const response = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) return [];
  const payload = (await response.json()) as {
    rows?: Array<{ keys?: string[]; clicks?: number; impressions?: number; position?: number }>;
  };
  return (payload.rows ?? []).map((row) => ({
    label: row.keys?.[0] ?? "",
    clicks: Math.round(row.clicks ?? 0),
    impressions: Math.round(row.impressions ?? 0),
    position: Math.round((row.position ?? 0) * 10) / 10,
  }));
}

function stamp(date: Date) {
  return date.toISOString().slice(0, 10);
}
