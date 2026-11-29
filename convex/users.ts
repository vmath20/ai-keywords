import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";
import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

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
