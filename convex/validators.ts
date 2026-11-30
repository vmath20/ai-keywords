import { v } from "convex/values";

export const intent = v.union(
  v.literal("pain"),
  v.literal("exploring"),
  v.literal("ready"),
  v.literal("comparing"),
  v.literal("brand"),
);

export const step = v.union(
  v.literal("referral"),
  v.literal("describe"),
  v.literal("market"),
  v.literal("prompts"),
  v.literal("check"),
  v.literal("paywall"),
  v.literal("ready"),
);
