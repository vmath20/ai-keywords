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

function nameKey(name: string) {
  return `name:${name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`;
}

function logoKey(value: string) {
  const raw = value.trim();
  if (raw.startsWith("name:")) return raw;
  return cleanDomain(raw);
}

async function load(ctx: QueryCtx, domains: string[]) {
  const result: Record<string, string | null> = {};
  for (const raw of domains.slice(0, 80)) {
    const domain = logoKey(raw);
    if (!domain.startsWith("name:") && !domain.includes(".")) continue;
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
    const domain = logoKey(args.domain);
    if (!domain.startsWith("name:") && !domain.includes(".")) return;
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

async function fetchByName(name: string) {
  const key = process.env.CONTEXT_DEV_API_KEY?.trim();
  if (!key || name.trim().length < 3) return null;
  const response = await fetch("https://api.context.dev/v1/brand/retrieve", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ type: "by_name", name: name.trim().slice(0, 30), maxSpeed: true, timeoutMS: 20_000 }),
  });
  if (!response.ok) return { logoUrl: undefined, name: undefined, domain: undefined };
  const payload = (await response.json()) as {
    brand?: { title?: string; domain?: string; logos?: Array<{ url?: string; type?: string; mode?: string }> };
  };
  return {
    logoUrl: pickLogo(payload.brand?.logos),
    name: payload.brand?.title?.trim() || undefined,
    domain: payload.brand?.domain ? cleanDomain(payload.brand.domain) : undefined,
  };
}

export const ensureNames = action({
  args: { names: v.array(v.string()) },
  handler: async (ctx, args) => {
    await requireUserId(ctx);
    const names = [...new Set(args.names.map((name) => name.replace(/\s+/g, " ").trim()).filter((name) => name.length >= 3))].slice(0, 8);
    const cached = await ctx.runQuery(internal.logos.readCached, { domains: names.map(nameKey) });
    const missing = names.filter((name) => !(nameKey(name) in cached));
    await Promise.all(
      missing.map(async (name) => {
        const brand = await fetchByName(name);
        if (!brand) return;
        await ctx.runMutation(internal.logos.save, {
          domain: nameKey(name),
          logoUrl: brand.logoUrl,
          name: brand.name ?? name,
        });
        if (brand.domain?.includes(".")) {
          await ctx.runMutation(internal.logos.save, {
            domain: brand.domain,
            logoUrl: brand.logoUrl,
            name: brand.name ?? name,
          });
        }
      }),
    );
  },
});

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
