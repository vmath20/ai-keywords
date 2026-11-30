import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";
import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireUserId } from "./guard";

export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return { name: user.name ?? "", email: user.email ?? "", image: user.image ?? null };
  },
});

export const createFromGoogle = internalMutation({
  args: {
    method: v.object({
      name: v.literal("google"),
      profile: vGoogleProfile,
    }),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const profile = args.method.profile;
    const existing = await ctx.db
      .query("users")
      .withIndex("by_google", (q) => q.eq("googleId", profile.id))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("users", {
      googleId: profile.id,
      email: profile.email,
      name: profile.name,
      image: profile.picture,
    });
  },
});
