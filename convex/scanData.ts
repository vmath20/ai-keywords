import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, internalQuery, query } from "./_generated/server";
import { requireProject, requireUserId } from "./guard";

const CAP = 50;

export const progress = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await requireProject(ctx, args.projectId, userId);
    const runs = await ctx.db
      .query("checkRuns")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(6);
    const running = runs.find((run) => run.status === "running");
    if (!running) return { running: false, done: 0, total: 0 };
    const jobs = await ctx.db.query("scanJobs").withIndex("by_run", (q) => q.eq("runId", running._id)).collect();
    if (!jobs.length) return { running: false, done: 0, total: 0 };
    return { running: true, done: jobs.filter((job) => job.status !== "pending").length, total: jobs.length };
  },
});

export const dueProjects = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const projects = await ctx.db.query("projects").take(40);
    return projects
      .filter((project) => project.step === "ready" && project.scanEvery && (project.nextScanAt ?? 0) <= now)
      .slice(0, 2)
      .map((project) => project._id);
  },
});

export const prepare = internalMutation({
  args: { projectId: v.id("projects"), providers: v.array(v.string()) },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found.");
    const running = await ctx.db
      .query("checkRuns")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(4);
    for (const run of running) {
      if (run.status === "running" && Date.now() - run.startedAt > 2 * 60 * 60 * 1000) {
        await ctx.db.patch(run._id, { status: "error", finishedAt: Date.now(), error: "The scan stopped before it finished." });
      }
    }
    if (running.some((run) => run.status === "running" && Date.now() - run.startedAt <= 2 * 60 * 60 * 1000)) {
      return { error: "A scan is already running." as const };
    }
    const prompts = await ctx.db
      .query("prompts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .take(150);
    const tracked = prompts
      .filter((item) => item.monitored)
      .sort((a, b) => b.priority - a.priority)
      .slice(0, CAP);
    if (!tracked.length) return { error: "Pause is on for every prompt. Resume at least one." as const };
    if (!args.providers.length) return { error: "Choose at least one platform in Settings." as const };
    const runId = await ctx.db.insert("checkRuns", {
      projectId: args.projectId,
      userId: project.userId,
      status: "running",
      startedAt: Date.now(),
      promptIds: tracked.map((item) => item._id),
      providers: args.providers,
    });
    for (const prompt of tracked) {
      for (const provider of args.providers) {
        await ctx.db.insert("scanJobs", {
          runId,
          projectId: args.projectId,
          promptId: prompt._id,
          provider,
          question: prompt.question,
          status: "pending",
        });
      }
    }
    return { runId, total: tracked.length * args.providers.length };
  },
});

export const claim = internalMutation({
  args: { runId: v.id("checkRuns") },
  handler: async (ctx, args) => {
    const jobs = await ctx.db.query("scanJobs").withIndex("by_run", (q) => q.eq("runId", args.runId)).collect();
    const pending = jobs.filter((job) => job.status === "pending").slice(0, 3);
    const run = await ctx.db.get(args.runId);
    if (!run) return { jobs: [], remaining: 0, projectId: null };
    return {
      projectId: run.projectId,
      remaining: jobs.filter((job) => job.status === "pending").length,
      jobs: pending.map((job) => ({
        id: job._id,
        promptId: job.promptId,
        provider: job.provider,
        question: job.question,
      })),
    };
  },
});

export const completeJob = internalMutation({
  args: { jobId: v.id("scanJobs"), status: v.union(v.literal("done"), v.literal("error")) },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.jobId, { status: args.status });
  },
});

export const finish = internalMutation({
  args: { runId: v.id("checkRuns"), status: v.union(v.literal("done"), v.literal("error")), error: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const run = await ctx.db.get(args.runId);
    if (!run) return;
    await ctx.db.patch(args.runId, { status: args.status, finishedAt: Date.now(), error: args.error });
    const project = await ctx.db.get(run.projectId);
    if (!project?.scanEvery) return;
    const days = project.scanEvery === "day" ? 1 : project.scanEvery === "week" ? 7 : 30;
    await ctx.db.patch(project._id, { nextScanAt: Date.now() + days * 24 * 60 * 60 * 1000, updatedAt: Date.now() });
  },
});

export const bundle = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) return null;
    const aliases = await ctx.db.query("brandAliases").withIndex("by_project", (q) => q.eq("projectId", args.projectId)).collect();
    return {
      name: project.name,
      competitors: project.competitors.map((item) => item.name),
      aliases: aliases.map((item) => ({ alias: item.alias, canonical: item.canonical })),
      scanEvery: project.scanEvery ?? null,
      scanProviders: project.scanProviders ?? [],
    };
  },
});

export const tick = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const projects = await ctx.db.query("projects").take(40);
    const due = projects
      .filter((project) => project.step === "ready" && project.scanEvery && (project.nextScanAt ?? 0) <= now)
      .slice(0, 2);
    for (const project of due) {
      await ctx.scheduler.runAfter(0, internal.scan.startInternal, { projectId: project._id });
    }
    return due.length;
  },
});
