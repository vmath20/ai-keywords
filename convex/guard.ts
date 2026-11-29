import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { ActionCtx, MutationCtx, QueryCtx } from "./_generated/server";

export async function requireUserId(ctx: QueryCtx | MutationCtx | ActionCtx) {
  const userId = await getAuthUserId(ctx as QueryCtx);
  if (userId === null) throw new ConvexError("Sign in to continue.");
  return userId;
}

export async function requireProject(
  ctx: QueryCtx | MutationCtx,
  projectId: Id<"projects">,
  userId: Id<"users">,
) {
  const project = await ctx.db.get(projectId);
  if (!project || project.userId !== userId) {
    throw new ConvexError("Project not found.");
  }
  return project;
}

export function lines(value: string[]) {
  return value.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 24);
}

export type ProjectDoc = Doc<"projects">;
