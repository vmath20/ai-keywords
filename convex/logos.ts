import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action, internalMutation, internalQuery, query, type QueryCtx } from "./_generated/server";
import { requireUserId } from "./guard";

const MONTH = 30 * 24 * 60 * 60 * 1000;

function cleanDomain(value: string) {
  return value
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .trim()
    .toLowerCase();
}

function pickLogo(logos: Array<{ url?: string; type?: string; mode?: string }> | null | undefined) {
  const list = Array.isArray(logos) ? logos.filter((logo) => logo.url) : [];
  const chosen =
    list.find((logo) => logo.type === "icon" && logo.mode === "light") ??
    list.find((logo) => logo.type === "icon" && logo.mode === "has_opaque_background") ??
    list.find((logo) => logo.type === "icon") ??
    list.find((logo) => logo.type === "logo" && logo.mode === "light") ??
    list.find((logo) => logo.type === "logo") ??
    list[0];
  return chosen?.url;
}

async function load(ctx: QueryCtx, domains: string[]) {
  const result: Record<string, string | null> = {};
  for (const raw of domains.slice(0, 20)) {
    const domain = cleanDomain(raw);
    if (!domain.includes(".")) continue;
    const row = await ctx.db
      .query("brandLogos")
      .withIndex("by_domain", (q) => q.eq("domain", domain))
      .unique();
    if (!row || Date.now() - row.updatedAt > MONTH) continue;
    result[domain] = row.logoUrl ?? null;
  }
  return result;
}

export const lookup = query({
  args: { domains: v.array(v.string()) },
  handler: async (ctx, args) => {
    await requireUserId(ctx);
    return await load(ctx, args.domains);
  },
});

export const readCached = internalQuery({
  args: { domains: v.array(v.string()) },
  handler: async (ctx, args) => load(ctx, args.domains),
});

export const save = internalMutation({
  args: {
    domain: v.string(),
    logoUrl: v.optional(v.string()),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const domain = cleanDomain(args.domain);
    if (!domain.includes(".")) return;
    const existing = await ctx.db
      .query("brandLogos")
      .withIndex("by_domain", (q) => q.eq("domain", domain))
      .unique();
    const fields = {
      logoUrl: args.logoUrl,
      name: args.name,
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, fields);
    else await ctx.db.insert("brandLogos", { domain, ...fields });
  },
});

async function fetchLogo(domain: string) {
  const key = process.env.CONTEXT_DEV_API_KEY?.trim();
  if (!key) return null;
  const response = await fetch("https://api.context.dev/v1/brand/retrieve", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ type: "by_domain", domain, maxSpeed: true, timeoutMS: 20_000 }),
  });
  if (!response.ok) return { logoUrl: undefined, name: undefined };
  const payload = (await response.json()) as {
    brand?: { title?: string; logos?: Array<{ url?: string; type?: string; mode?: string }> };
  };
  return {
    logoUrl: pickLogo(payload.brand?.logos),
    name: payload.brand?.title?.trim() || undefined,
  };
}

export const ensure = action({
  args: { domains: v.array(v.string()) },
  handler: async (ctx, args) => {
    await requireUserId(ctx);
    const domains = [...new Set(args.domains.map(cleanDomain).filter((domain) => domain.includes(".")))].slice(0, 12);
    const cached = await ctx.runQuery(internal.logos.readCached, { domains });
    const missing = domains.filter((domain) => !(domain in cached));
    await Promise.all(
      missing.map(async (domain) => {
        const brand = await fetchLogo(domain);
        if (!brand) return;
        await ctx.runMutation(internal.logos.save, { domain, logoUrl: brand.logoUrl, name: brand.name });
      }),
    );
  },
});
