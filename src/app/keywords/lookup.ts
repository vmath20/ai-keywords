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
  url: string | null;
};

export type Opportunity = {
  keyword: string;
  volume: number;
  cpc: number;
  difficulty: number | null;
  intent: string;
  seed: string;
  startUrl: string | null;
  startKeyword: string | null;
  startPosition: number | null;
};

export type TrafficSlice = {
  label: string;
  visits: number;
};

export type PageTraffic = {
  page: string;
  visits: number;
};

export type RankBand = {
  label: string;
  keywords: number;
};

export type PaidKeyword = {
  keyword: string;
  volume: number;
  cpc: number | null;
  clicks: number | null;
  cost: number | null;
  competitors: number | null;
};

export type MonthStats = {
  label: string;
  organicClicks: number | null;
  paidClicks: number | null;
  adBudget: number | null;
  averageOrganicRank: number | null;
  averageAdRank: number | null;
  organicKeywords: number | null;
  adsPurchased: number | null;
};

export type TrafficReport = {
  organicVisits: number | null;
  paidVisits: number | null;
  organicBands: RankBand[];
  paidBands: RankBand[];
  paidKeywords: PaidKeyword[];
  paidKeywordTotal: number | null;
  month: MonthStats | null;
  pages: PageTraffic[];
  countries: TrafficSlice[];
};

export type KeywordReport = {
  domain: string;
  total: number;
  rows: KeywordRow[];
  opportunities: Opportunity[];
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
  const [keywordPayload, pagesPayload, spyfuPayload, paidPayload, ...marketPayloads] = await Promise.all([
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
    treg(key, "spyfu.google.domain.overview", { domain, countryCode: "US", pastNMonths: 1 }, "GET"),
    treg(key, "spyfu.google.domain.paid_keywords", {
      query: domain,
      countryCode: "US",
      pageSize: 12,
      sortBy: "SearchVolume",
      sortOrder: "Descending",
    }, "GET"),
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
  const opportunities = await relatedOpenings(key, domain, rows);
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
    opportunities,
    traffic: {
      organicVisits: unitedStates === null ? null : Math.round(unitedStates),
      paidVisits: paid === null ? null : Math.round(paid),
      organicBands: readBands(marketPayloads[0]?.body, "organic"),
      paidBands: readBands(marketPayloads[0]?.body, "paid"),
      paidKeywords: readPaid(paidPayload?.body),
      paidKeywordTotal: paidTotal(paidPayload?.body),
      month: readMonth(spyfuPayload?.body),
      pages: readPages(pagesPayload?.body),
      countries: countries.sort((a, b) => b.visits - a.visits),
    },
  };
}

async function treg(key: string, endpoint: string, body: unknown, method: "GET" | "POST" = "POST") {
  const url = new URL(`${TREG}/${endpoint}`);
  const headers: Record<string, string> = {
    "x-treg-token": key,
    "x-treg-route-max-cost": "0.08",
  };
  if (method === "GET" && body && typeof body === "object") {
    for (const [name, value] of Object.entries(body)) {
      if (value !== undefined && value !== null) url.searchParams.set(name, String(value));
    }
  } else {
    headers["content-type"] = "application/json";
  }
  const response = await fetch(url, {
    method,
    headers,
    body: method === "POST" ? JSON.stringify(body) : undefined,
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
    url: typeof row.url === "string" ? row.url : null,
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

const BANDS: [string, string][] = [
  ["pos_1", "Position 1"],
  ["pos_2_3", "Positions 2–3"],
  ["pos_4_10", "Positions 4–10"],
  ["pos_11_20", "Positions 11–20"],
  ["pos_21_30", "Positions 21–30"],
  ["pos_31_40", "Positions 31–40"],
  ["pos_41_50", "Positions 41–50"],
  ["pos_51_60", "Positions 51–60"],
  ["pos_61_70", "Positions 61–70"],
  ["pos_71_80", "Positions 71–80"],
  ["pos_81_90", "Positions 81–90"],
  ["pos_91_100", "Positions 91–100"],
];

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function readBands(body: unknown, channel: "organic" | "paid"): RankBand[] {
  const metrics = firstMetrics(body);
  const block = metrics?.[channel];
  if (!block || typeof block !== "object") return [];
  const record = block as Record<string, unknown>;
  return BANDS.flatMap(([key, label]) => {
    const keywords = record[key];
    return typeof keywords === "number" && keywords > 0 ? [{ label, keywords: Math.round(keywords) }] : [];
  });
}

function readPaid(body: unknown): PaidKeyword[] {
  return spyfuRows(body).flatMap((row) => {
    if (typeof row.keyword !== "string" || !row.keyword.trim()) return [];
    return [{
      keyword: row.keyword.trim(),
      volume: Math.round(numberOr(row.searchVolume, 0)),
      cpc: finite(row.exactCostPerClick),
      clicks: finite(row.exactMonthlyClicks),
      cost: finite(row.exactMonthlyCost),
      competitors: finite(row.paidCompetitors),
    }];
  });
}

function paidTotal(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const total = (body as { totalMatchingResults?: unknown }).totalMatchingResults;
  return typeof total === "number" && Number.isFinite(total) ? Math.round(total) : null;
}

function readMonth(body: unknown): MonthStats | null {
  const row = spyfuRows(body)[0];
  if (!row) return null;
  const month = numberOr(row.searchMonth, 0);
  const year = numberOr(row.searchYear, 0);
  return {
    label: month >= 1 && month <= 12 && year ? `${MONTHS[month]} ${year}` : "Latest month",
    organicClicks: finite(row.monthlyOrganicClicks),
    paidClicks: finite(row.monthlyPaidClicks),
    adBudget: finite(row.monthlyBudget),
    averageOrganicRank: finite(row.averageOrganicRank),
    averageAdRank: finite(row.averageAdRank),
    organicKeywords: finite(row.totalOrganicResults),
    adsPurchased: finite(row.totalAdsPurchased),
  };
}

function spyfuRows(body: unknown) {
  if (!body || typeof body !== "object") return [];
  const results = (body as { results?: unknown }).results;
  if (!Array.isArray(results)) return [];
  return results.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === "object");
}

function finite(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function relatedOpenings(key: string, domain: string, rows: KeywordRow[]): Promise<Opportunity[]> {
  const seed = pickSeed(domain, rows);
  if (!seed) return [];
  const response = await treg(key, "serpstat.google.keywords.ideas", {
    method: "SerpstatKeywordProcedure.getRelatedKeywords",
    id: "1",
    params: {
      keyword: seed.keyword,
      se: "g_us",
      withIntents: true,
      size: 15,
      sort: { region_queries_count: "desc" },
    },
  });
  if (!response.ok) return [];
  const body = response.body as { result?: { data?: unknown } } | null;
  const ideas = Array.isArray(body?.result?.data) ? body.result.data : [];
  const owned = new Set(rows.map((row) => row.keyword.toLowerCase()));
  const openings: Opportunity[] = [];
  for (const idea of ideas) {
    const row = readIdea(idea);
    if (!row || owned.has(row.keyword.toLowerCase()) || row.keyword.toLowerCase() === seed.keyword.toLowerCase()) continue;
    const start = closestPage(row.keyword, rows) ?? seed;
    openings.push({
      keyword: row.keyword,
      volume: row.volume,
      cpc: row.cpc,
      difficulty: row.difficulty,
      intent: row.intent,
      seed: seed.keyword,
      startUrl: start.url,
      startKeyword: start.keyword,
      startPosition: start.position,
    });
  }
  return openings.sort((a, b) => b.volume - a.volume).slice(0, 8);
}

function readIdea(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.keyword !== "string" || !row.keyword.trim()) return null;
  const intents = Array.isArray(row.intents) ? row.intents.filter((item): item is string => typeof item === "string") : [];
  return {
    keyword: row.keyword.trim(),
    volume: Math.round(numberOr(row.region_queries_count, 0)),
    cpc: numberOr(row.cost, 0),
    difficulty: typeof row.difficulty === "number" ? row.difficulty : null,
    intent: intents[0] || "unspecified",
  };
}

function pickSeed(domain: string, rows: KeywordRow[]) {
  const brand = domain.split(".")[0]?.toLowerCase() ?? "";
  const topical = rows.filter((row) => brand.length < 3 || !row.keyword.toLowerCase().includes(brand));
  const pool = topical.length ? topical : rows;
  return [...pool].sort((a, b) => b.volume - a.volume)[0] ?? null;
}

function closestPage(keyword: string, rows: KeywordRow[]) {
  const words = new Set(keyword.toLowerCase().split(/\s+/).filter((word) => word.length > 2));
  let best: KeywordRow | null = null;
  let score = 0;
  for (const row of rows) {
    if (!row.url) continue;
    const overlap = row.keyword.toLowerCase().split(/\s+/).filter((word) => words.has(word)).length;
    if (overlap > score) {
      score = overlap;
      best = row;
    }
  }
  return score > 0 ? best : null;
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
