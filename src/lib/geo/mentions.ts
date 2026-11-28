import { postJson } from "../providers/http";
import { hasDataForSeoCredentials } from "../providers/dataforseo";
import { hostnameOf, textHasName } from "./format";
import type { GeoMention, GeoSource } from "./types";

interface MentionSource {
  title?: string | null;
  domain?: string | null;
  url?: string | null;
}

interface MentionItem {
  question?: string;
  answer?: string;
  sources?: MentionSource[] | null;
  ai_search_volume?: number;
}

interface DfsEnvelope<T> {
  status_code?: number;
  tasks?: Array<{
    status_code?: number;
    status_message?: string;
    result?: T[] | null;
  }>;
}

function authHeader() {
  const login = process.env.DATAFORSEO_LOGIN!.trim();
  const password = process.env.DATAFORSEO_PASSWORD!.trim();
  return `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`;
}

function sourcesOf(item: MentionItem): GeoSource[] {
  if (!Array.isArray(item.sources)) return [];
  return item.sources
    .map((source) => ({
      title: source.title?.trim() || source.domain?.trim() || "Source",
      domain: (source.domain || hostnameOf(source.url || "")).replace(/^www\./, ""),
      url: source.url || "",
    }))
    .filter((source) => source.domain || source.url)
    .slice(0, 4);
}

export async function measureMentions(input: {
  category: string;
  brandName: string;
  domain: string;
  competitors: string[];
}): Promise<{ mentions: GeoMention[]; total: number; note?: string; ok: boolean }> {
  if (!hasDataForSeoCredentials()) {
    return {
      mentions: [],
      total: 0,
      note: "DataForSEO credentials are missing, so AI Overview mentions were skipped.",
      ok: false,
    };
  }

  const keyword = input.category.replace(/[?!.]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  if (keyword.length < 2) {
    return { mentions: [], total: 0, note: "No category keyword for AI Overview lookup.", ok: false };
  }

  try {
    const live = await postJson<
      DfsEnvelope<{ total_count?: number; items?: MentionItem[] | null }>
    >(
      "https://api.dataforseo.com/v3/ai_optimization/llm_mentions/search_mentions/live",
      [
        {
          language_name: "English",
          location_code: 2840,
          platform: "google",
          target: [
            {
              keyword,
              search_filter: "include",
              search_scope: ["question"],
              match_type: "word_match",
            },
          ],
          order_by: ["ai_search_volume,desc"],
          limit: 8,
        },
      ],
      { headers: { Authorization: authHeader() }, timeoutMs: 32_000 },
    );

    const task = live.tasks?.[0];
    if (!task || task.status_code !== 20000) {
      throw new Error(task?.status_message || "AI Overview lookup failed");
    }
    const result = task.result?.[0];
    const items = (result?.items ?? []).filter((item) => item.question);
    const host = input.domain.replace(/^www\./, "");

    const mentions: GeoMention[] = items.map((item) => {
      const answer = item.answer?.replace(/\s+/g, " ").trim() || "";
      const sources = sourcesOf(item);
      const brandNamed =
        textHasName(answer, input.brandName) ||
        sources.some((source) => source.domain === host || source.domain.endsWith(`.${host}`));
      const competitorsNamed = input.competitors.filter((name) => textHasName(answer, name));
      return {
        question: item.question!.replace(/\s+/g, " ").trim(),
        answer: answer.slice(0, 420),
        volume: Math.round(item.ai_search_volume ?? 0),
        brandNamed,
        competitorsNamed,
        sources,
      };
    });

    return {
      mentions,
      total: result?.total_count ?? mentions.length,
      ok: true,
    };
  } catch (error) {
    return {
      mentions: [],
      total: 0,
      note: `AI Overview lookup failed (${error instanceof Error ? error.message : "unknown"}).`,
      ok: false,
    };
  }
}
