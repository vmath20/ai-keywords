import { v } from "convex/values";
import { internalMutation, internalQuery, query } from "./_generated/server";
import { requireProject, requireUserId } from "./guard";

const source = v.union(v.literal("sitemap"), v.literal("crawl"), v.literal("citation"), v.literal("shipped"));

export const list = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const rows = await ctx.db
      .query("sitePages")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(200);
    return rows.map((row) => ({ path: row.path, source: row.source }));
  },
});

export const citedUrls = internalQuery({
  args: { projectId: v.id("projects"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const project = await requireProject(ctx, args.projectId, args.userId);
    const runs = await ctx.db
      .query("checkRuns")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    const host = project.domain.replace(/^www\./, "").toLowerCase();
    const paths = new Set<string>();
    for (const run of runs) {
      if (run.status !== "done") continue;
      const answers = await ctx.db.query("checkAnswers").withIndex("by_run", (q) => q.eq("runId", run._id)).collect();
      for (const answer of answers) {
        for (const cite of answer.citations) {
          const path = pathOnHost(cite.url, host);
          if (path) paths.add(path);
        }
      }
    }
    return [...paths];
  },
});

export const replaceDiscovered = internalMutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    source,
    paths: v.array(v.string()),
    cited: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await requireProject(ctx, args.projectId, args.userId);
    const existing = await ctx.db
      .query("sitePages")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const row of existing) {
      if (row.source !== "shipped") await ctx.db.delete(row._id);
    }
    const kept = new Set(
      existing.filter((row) => row.source === "shipped").map((row) => row.path),
    );
    const now = Date.now();
    for (const path of args.paths.slice(0, 160)) {
      if (kept.has(path)) continue;
      kept.add(path);
      await ctx.db.insert("sitePages", { projectId: args.projectId, path, source: args.source, updatedAt: now });
    }
    for (const path of args.cited.slice(0, 80)) {
      if (kept.has(path)) continue;
      kept.add(path);
      await ctx.db.insert("sitePages", { projectId: args.projectId, path, source: "citation", updatedAt: now });
    }
  },
});

function pathOnHost(url: string, host: string) {
  try {
    const parsed = new URL(url);
    const name = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (name !== host && !name.endsWith(`.${host}`)) return "";
    const path = parsed.pathname || "/";
    return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  } catch {
    return "";
  }
}
