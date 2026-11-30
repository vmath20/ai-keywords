"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { requireUserId } from "./guard";

const API = "https://backend.composio.dev/api/v3.1";

type Row = { label: string; clicks: number; impressions: number; position: number };

export const link = action({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<{ url: string } | { error: string }> => {
    const userId = await requireUserId(ctx);
    await ctx.runQuery(internal.projects.getOwned, { projectId: args.projectId, userId });
    const key = process.env.COMPOSIO_API_KEY?.trim();
    if (!key) {
      return { error: "Add COMPOSIO_API_KEY on the Convex deployment. Composio connects Google Search Console and keeps the Google tokens." };
    }
    const site = process.env.SITE_URL || "https://ai-keywords-mu.vercel.app";
    const callback = `${site}/dashboard?gsc=composio`;
    const session = await post(key, "/tool_router/session", {
      user_id: userId,
      toolkits: { enable: ["google_search_console"] },
      manage_connections: { enable: false, callback_url: callback },
    });
    const sessionId = sessionIdOf(session);
    if (!sessionId) return { error: "Composio did not start a Search Console session." };
    const linked = await post(key, `/tool_router/session/${sessionId}/link`, {
      toolkit: "google_search_console",
      callback_url: callback,
    });
    const url = text(linked, "redirect_url") || text(linked, "redirectUrl");
    if (!url) return { error: "Composio did not return a Search Console connect link." };
    return { url };
  },
});

export const sync = action({
  args: { projectId: v.id("projects"), siteUrl: v.optional(v.string()) },
  handler: async (ctx, args): Promise<{ siteUrl: string; sites: string[]; queries: Row[]; pages: Row[]; connectedAccountId?: string } | { error: string }> => {
    const userId = await requireUserId(ctx);
    await ctx.runQuery(internal.projects.getOwned, { projectId: args.projectId, userId });
    const key = process.env.COMPOSIO_API_KEY?.trim();
    if (!key) {
      return { error: "Add COMPOSIO_API_KEY on the Convex deployment before Search Console can load." };
    }
    const session = await post(key, "/tool_router/session", {
      user_id: userId,
      toolkits: { enable: ["google_search_console"] },
      manage_connections: { enable: false },
    });
    const sessionId = sessionIdOf(session);
    if (!sessionId) return { error: "Composio did not start a Search Console session." };
    const listed = await execute(key, sessionId, "GOOGLE_SEARCH_CONSOLE_LIST_SITES", {});
    if (listed.error) return { error: listed.error };
    const sites = siteUrls(listed.data);
    if (!sites.length) return { error: "That Google account has no verified Search Console property." };
    const siteUrl = pickSite(sites, args.siteUrl);
    const end = new Date();
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    const range = { site_url: siteUrl, start_date: stamp(start), end_date: stamp(end), row_limit: 50 };
    const queries = await execute(key, sessionId, "GOOGLE_SEARCH_CONSOLE_SEARCH_ANALYTICS_QUERY", { ...range, dimensions: ["query"] });
    const pages = await execute(key, sessionId, "GOOGLE_SEARCH_CONSOLE_SEARCH_ANALYTICS_QUERY", { ...range, dimensions: ["page"], row_limit: 25 });
    return {
      siteUrl,
      sites,
      queries: metricRows(queries.data),
      pages: metricRows(pages.data),
      connectedAccountId: text(listed.data, "connected_account_id") || undefined,
    };
  },
});

async function post(key: string, path: string, body: unknown) {
  const response = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "x-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const message = String(record.message || record.error || "Composio request failed.");
    throw new Error(message.slice(0, 220));
  }
  return payload as Record<string, unknown>;
}

async function execute(key: string, sessionId: string, tool: string, args: Record<string, unknown>) {
  try {
    const payload = await post(key, `/tool_router/session/${sessionId}/execute`, { tool_slug: tool, arguments: args });
    const error = text(payload, "error");
    if (error && payload.successful === false) return { data: payload, error };
    return { data: payload, error: "" };
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Search Console request failed.";
    return { data: {}, error: message };
  }
}

function siteUrls(payload: unknown) {
  const found: string[] = [];
  walk(unwrap(payload), found);
  return [...new Set(found)];
}

function walk(value: unknown, found: string[]) {
  if (!value || found.length > 40) return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, found);
    return;
  }
  const record = recordOf(value);
  if (!record) return;
  const url = record.siteUrl ?? record.site_url;
  if (typeof url === "string" && (url.startsWith("http") || url.startsWith("sc-domain:"))) found.push(url);
  for (const child of Object.values(record)) {
    if (child && typeof child === "object") walk(child, found);
  }
}

function metricRows(payload: unknown): Row[] {
  const data = unwrap(payload);
  const record = recordOf(data);
  const list = record?.rows;
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      const row = recordOf(item);
      const keys = Array.isArray(row?.keys) ? row.keys : [];
      return {
        label: String(keys[0] ?? ""),
        clicks: Math.round(Number(row?.clicks ?? 0)),
        impressions: Math.round(Number(row?.impressions ?? 0)),
        position: Math.round(Number(row?.position ?? 0) * 10) / 10,
      };
    })
    .filter((row) => row.label);
}

function pickSite(sites: string[], preferred?: string) {
  if (preferred && sites.includes(preferred)) return preferred;
  return sites[0];
}

function unwrap(value: unknown): unknown {
  const record = recordOf(value);
  if (!record) return value;
  const data = record.data ?? record.response_data;
  if (typeof data === "string") {
    try {
      return unwrap(JSON.parse(data));
    } catch {
      return data;
    }
  }
  if (data && typeof data === "object") return unwrap(data);
  return value;
}

function recordOf(value: unknown) {
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

function sessionIdOf(payload: Record<string, unknown>) {
  const nested = recordOf(payload.session);
  return text(payload, "session_id") || text(payload, "sessionId") || text(payload, "id") || text(nested, "session_id") || text(nested, "id");
}

function text(value: unknown, key: string) {
  const record = recordOf(value);
  const found = record?.[key];
  return typeof found === "string" ? found : "";
}

function stamp(date: Date) {
  return date.toISOString().slice(0, 10);
}
