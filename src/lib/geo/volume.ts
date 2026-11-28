import { postJson } from "../providers/http";
import { hasDataForSeoCredentials } from "../providers/dataforseo";
import { MARKETS } from "./markets";
import type { DraftKeyword } from "./plan";

interface VolumeItem {
  keyword?: string;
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

async function volumeForMarket(
  marketId: string,
  keywords: string[],
): Promise<Map<string, number>> {
  const market = MARKETS.find((item) => item.id === marketId);
  if (!market || keywords.length === 0) return new Map();

  const live = await postJson<DfsEnvelope<{ items?: VolumeItem[] | null }>>(
    "https://api.dataforseo.com/v3/ai_optimization/ai_keyword_data/keywords_search_volume/live",
    [
      {
        keywords,
        location_code: market.location,
        language_name: market.language,
      },
    ],
    { headers: { Authorization: authHeader() }, timeoutMs: 22_000 },
  );

  const task = live.tasks?.[0];
  if (live.status_code && live.status_code !== 20000) {
    throw new Error(task?.status_message || "AI search volume failed");
  }
  if (!task || task.status_code !== 20000) {
    throw new Error(task?.status_message || "AI search volume failed");
  }

  const map = new Map<string, number>();
  for (const item of task.result?.[0]?.items ?? []) {
    if (!item.keyword) continue;
    map.set(item.keyword.toLowerCase(), Math.round(item.ai_search_volume ?? 0));
  }
  return map;
}

export async function measureVolumes(keywords: DraftKeyword[]): Promise<{
  volumes: Array<Record<string, number>>;
  notes: string[];
  ok: boolean;
}> {
  const volumes: Array<Record<string, number>> = keywords.map(() => ({}));

  if (!hasDataForSeoCredentials()) {
    return {
      volumes,
      notes: ["DataForSEO credentials are missing, so volume cells are empty."],
      ok: false,
    };
  }

  const notes: string[] = [];
  const settled = await Promise.allSettled(
    MARKETS.map(async (market) => {
      const phrases = Array.from(
        new Set(
          keywords
            .map((keyword) => keyword.phrases[market.id] || keyword.label)
            .map((phrase) => phrase.trim())
            .filter((phrase) => phrase.length > 1),
        ),
      ).slice(0, 20);
      const map = await volumeForMarket(market.id, phrases);
      return { marketId: market.id, map };
    }),
  );

  let failed = 0;
  for (const result of settled) {
    if (result.status === "rejected") {
      failed += 1;
      continue;
    }
    const { marketId, map } = result.value;
    keywords.forEach((keyword, index) => {
      const phrase = (keyword.phrases[marketId] || keyword.label).toLowerCase();
      volumes[index][marketId] = map.get(phrase) ?? 0;
    });
  }

  if (failed === MARKETS.length) {
    notes.push("AI search volume failed for every market.");
    return { volumes, notes, ok: false };
  }
  if (failed > 0) {
    notes.push(`AI search volume failed for ${failed} of ${MARKETS.length} markets.`);
  }
  return { volumes, notes, ok: true };
}
