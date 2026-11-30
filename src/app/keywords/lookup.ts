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

export type KeywordReport = {
  domain: string;
  total: number;
  rows: KeywordRow[];
};

const ENDPOINT = "https://treg.to/call/serpstat.google.domain.ranked_keywords";

export async function lookupKeywords(input: string): Promise<KeywordReport> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before looking up a domain.");
  const key = process.env.TREG_TOKEN;
  if (!key) throw new Error("Keyword lookup is not configured.");

  const { domain } = siteOrigin(input);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-treg-token": key,
      "x-treg-route-max-cost": "0.05",
    },
    body: JSON.stringify({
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
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as {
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
  return {
    domain,
    total: typeof payload?.result?.summary_info?.total === "number" ? payload.result.summary_info.total : rows.length,
    rows,
  };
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
