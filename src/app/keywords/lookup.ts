"use server";

import { authNext } from "@/lib/auth-server";
import { siteOrigin } from "@/lib/pending-site";

export type KeywordRow = {
  keyword: string;
  volume: number;
  cpc: number;
  intent: string;
  difficulty: number | null;
  position: number;
  traffic: number;
  competition: number | null;
};

export type TrafficSlice = {
  label: string;
  visits: number;
};

export type PageTraffic = {
  page: string;
  visits: number;
};

export type TrafficReport = {
  organicVisits: number | null;
  paidVisits: number | null;
  pages: PageTraffic[];
  countries: TrafficSlice[];
};

export type KeywordReport = {
  domain: string;
  total: number;
  rows: KeywordRow[];
  traffic: TrafficReport;
};

const TREG = "https://treg.to/call";

const MARKETS = [
  { code: 2840, language: "en", name: "United States" },
  { code: 2826, language: "en", name: "United Kingdom" },
  { code: 2124, language: "en", name: "Canada" },
  { code: 2036, language: "en", name: "Australia" },
  { code: 2276, language: "de", name: "Germany" },
  { code: 2356, language: "en", name: "India" },
] as const;

export async function lookupKeywords(input: string): Promise<KeywordReport> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before looking up a domain.");
  const key = process.env.TREG_TOKEN;
  if (!key) throw new Error("Keyword lookup is not configured.");

  const { domain } = siteOrigin(input);
  const [keywordPayload, pagesPayload, ...marketPayloads] = await Promise.all([
    treg(key, "serpstat.google.domain.ranked_keywords", {
      method: "SerpstatDomainProcedure.getDomainKeywords",
      id: "1",
      params: {
        domain,
        se: "g_us",
        withIntents: true,
        size: 40,
        sort: { region_queries_count: "desc" },
      },
    }),
    treg(key, "dataforseo.x.dataforseo-labs-google-relevant-pages-live", [
      {
        target: domain,
        location_code: 2840,
        language_code: "en",
        limit: 12,
        order_by: ["metrics.organic.etv,desc"],
      },
    ]),
    ...MARKETS.map((market) =>
      treg(key, "dataforseo.x.dataforseo-labs-google-domain-rank-overview-live", [
        { target: domain, location_code: market.code, language_code: market.language },
      ]),
    ),
  ]);

  const response = keywordPayload;

  const payload = response.body as {
    result?: { data?: unknown; summary_info?: { total?: number } };
    error?: { message?: string };
    message?: string;
  } | null;

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || "The keyword lookup failed.";
    throw new Error(message);
  }

  const data = Array.isArray(payload?.result?.data) ? payload.result.data : [];
  const rows = dedupe(data.map(readRow).filter((row): row is KeywordRow => row !== null));
  const countries: TrafficSlice[] = [];
  MARKETS.forEach((market, index) => {
    const visits = organicVisits(marketPayloads[index]?.body);
    if (visits !== null && visits > 0) countries.push({ label: market.name, visits: Math.round(visits) });
  });

  const unitedStates = organicVisits(marketPayloads[0]?.body);
  const paid = paidVisits(marketPayloads[0]?.body);

  return {
    domain,
    total: typeof payload?.result?.summary_info?.total === "number" ? payload.result.summary_info.total : rows.length,
    rows,
    traffic: {
      organicVisits: unitedStates === null ? null : Math.round(unitedStates),
      paidVisits: paid === null ? null : Math.round(paid),
      pages: readPages(pagesPayload?.body),
      countries: countries.sort((a, b) => b.visits - a.visits),
    },
  };
}

async function treg(key: string, endpoint: string, body: unknown) {
  const response = await fetch(`${TREG}/${endpoint}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-treg-token": key,
      "x-treg-route-max-cost": "0.08",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  return { ok: response.ok, body: payload };
}

function readRow(value: unknown): KeywordRow | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.keyword !== "string" || !row.keyword.trim()) return null;
  const volume = numberOr(row.region_queries_count, 0);
  const position = numberOr(row.position, 0);
  if (position <= 0) return null;
  const intents = Array.isArray(row.intents) ? row.intents.filter((item): item is string => typeof item === "string") : [];
  return {
    keyword: row.keyword.trim(),
    volume,
    cpc: numberOr(row.cost, 0),
    intent: intents[0] || "unspecified",
    difficulty: typeof row.difficulty === "number" ? row.difficulty : null,
    position,
    traffic: numberOr(row.traff, 0),
    competition: typeof row.concurrency === "number" ? row.concurrency : null,
  };
}

function dedupe(rows: KeywordRow[]) {
  const best = new Map<string, KeywordRow>();
  for (const row of rows) {
    const key = row.keyword.toLowerCase();
    const current = best.get(key);
    if (!current || row.position < current.position) best.set(key, row);
  }
  return [...best.values()].sort((a, b) => b.volume - a.volume);
}

function numberOr(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function organicVisits(body: unknown) {
  return channelVisits(body, "organic");
}

function paidVisits(body: unknown) {
  return channelVisits(body, "paid");
}

function channelVisits(body: unknown, channel: "organic" | "paid") {
  const metrics = firstMetrics(body);
  const block = metrics?.[channel];
  if (!block || typeof block !== "object") return null;
  const etv = (block as { etv?: unknown }).etv;
  return typeof etv === "number" && Number.isFinite(etv) ? etv : null;
}

function readPages(body: unknown): PageTraffic[] {
  const items = taskItems(body);
  if (!items) return [];
  return items.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const page = (item as { page_address?: unknown }).page_address;
    const visits = (item as { metrics?: { organic?: { etv?: unknown } } }).metrics?.organic?.etv;
    if (typeof page !== "string" || typeof visits !== "number" || !Number.isFinite(visits) || visits <= 0) return [];
    return [{ page: shortPage(page), visits: Math.round(visits) }];
  });
}

function firstMetrics(body: unknown) {
  const items = taskItems(body);
  const first = items?.[0];
  if (!first || typeof first !== "object") return null;
  const metrics = (first as { metrics?: unknown }).metrics;
  return metrics && typeof metrics === "object" ? (metrics as Record<string, unknown>) : null;
}

function taskItems(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const tasks = (body as { tasks?: unknown }).tasks;
  if (!Array.isArray(tasks) || !tasks[0] || typeof tasks[0] !== "object") return null;
  const task = tasks[0] as { status_code?: number; result?: unknown };
  if (task.status_code !== 20000 || !Array.isArray(task.result) || !task.result[0]) return null;
  const result = task.result[0] as { items?: unknown };
  return Array.isArray(result.items) ? result.items : null;
}

function shortPage(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    return parsed.pathname === "/" ? host : `${host}${parsed.pathname.replace(/\/$/, "")}`;
  } catch {
    return url;
  }
}
