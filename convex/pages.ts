"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { requireUserId } from "./guard";

export const discover = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<{ found: "sitemap" | "crawl" | "citations"; count: number }> => {
    const userId = await requireUserId(ctx);
    const project = await ctx.runQuery(internal.projects.getOwned, { projectId: args.projectId, userId });
    const host = project.domain.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].toLowerCase();
    const origin = `https://${host}`;
    const sitemap = await sitemapUrls(origin, host);
    let found: "sitemap" | "crawl" | "citations" = sitemap.length ? "sitemap" : "citations";
    let paths = sitemap;
    if (!paths.length) {
      const crawled = await crawlUrls(origin, host);
      if (crawled.length) {
        paths = crawled;
        found = "crawl";
      }
    }
    const cited = await ctx.runQuery(internal.pagesData.citedUrls, { projectId: args.projectId, userId });
    const source = found === "sitemap" ? "sitemap" : found === "crawl" ? "crawl" : "citation";
    await ctx.runMutation(internal.pagesData.replaceDiscovered, {
      projectId: args.projectId,
      userId,
      source,
      paths,
      cited,
    });
    return { found, count: new Set([...paths, ...cited]).size };
  },
});

async function sitemapUrls(origin: string, host: string) {
  const found: string[] = [];
  const seen = new Set<string>();
  async function read(url: string, depth: number) {
    if (depth > 2 || seen.has(url) || found.length >= 160) return;
    seen.add(url);
    const response = await fetch(url, {
      headers: { "User-Agent": "KeywordNinja/1.0" },
      signal: AbortSignal.timeout(12_000),
    }).catch(() => null);
    if (!response?.ok) return;
    const xml = await response.text();
    const locs = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((match) => decode(match[1].trim()));
    if (/<sitemapindex/i.test(xml)) {
      for (const loc of locs.slice(0, 12)) await read(loc, depth + 1);
      return;
    }
    for (const loc of locs) {
      const path = pathOnHost(loc, host);
      if (path) found.push(path);
    }
  }
  await read(`${origin}/sitemap.xml`, 0);
  if (!found.length) await read(`${origin}/sitemap_index.xml`, 0);
  return [...new Set(found)].slice(0, 160);
}

async function crawlUrls(origin: string, host: string) {
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  if (!key) return [];
  const response = await fetch("https://api.firecrawl.dev/v1/map", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url: origin, limit: 80 }),
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  if (!response?.ok) return [];
  const payload = (await response.json()) as { links?: unknown; data?: { links?: unknown } | unknown };
  const nested = payload.data && typeof payload.data === "object" && "links" in payload.data ? payload.data.links : payload.data;
  const links = Array.isArray(payload.links) ? payload.links : Array.isArray(nested) ? nested : [];
  const paths: string[] = [];
  for (const link of links) {
    const url = typeof link === "string" ? link : link && typeof link === "object" && "url" in link ? String(link.url) : "";
    const path = pathOnHost(url, host);
    if (path) paths.push(path);
  }
  return [...new Set(paths)].slice(0, 80);
}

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

function decode(value: string) {
  return value.replace(/&amp;/g, "&");
}
