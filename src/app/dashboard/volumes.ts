"use server";

type Stat = { keyword: string; volume: number | null; difficulty: number | null };

export async function loadKeywordVolumes(keywords: string[]): Promise<Stat[]> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  const phrases = [...new Set(keywords.map((item) => item.replace(/\s+/g, " ").trim()).filter((item) => item.length >= 2))].slice(0, 20);
  if (!login || !password || phrases.length === 0) {
    return phrases.map((keyword) => ({ keyword, volume: null, difficulty: null }));
  }
  const auth = `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`;
  const [volumes, difficulty] = await Promise.all([
    post(
      "https://api.dataforseo.com/v3/ai_optimization/ai_keyword_data/keywords_search_volume/live",
      [{ keywords: phrases, location_code: 2840, language_name: "English" }],
      auth,
    ),
    post(
      "https://api.dataforseo.com/v3/dataforseo_labs/google/bulk_keyword_difficulty/live",
      [{ keywords: phrases, location_code: 2840, language_code: "en" }],
      auth,
    ),
  ]);
  return phrases.map((keyword) => ({
    keyword,
    volume: volumes.get(keyword.toLowerCase()) ?? null,
    difficulty: difficulty.get(keyword.toLowerCase()) ?? null,
  }));
}

async function post(url: string, body: unknown, auth: string) {
  const map = new Map<string, number>();
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) return map;
    const payload = (await response.json()) as {
      tasks?: Array<{ result?: Array<{ items?: Array<{ keyword?: string; ai_search_volume?: number; keyword_difficulty?: number }> }> }>;
    };
    for (const item of payload.tasks?.[0]?.result?.[0]?.items ?? []) {
      if (!item.keyword) continue;
      const value = item.ai_search_volume ?? item.keyword_difficulty;
      if (typeof value === "number") map.set(item.keyword.toLowerCase(), Math.round(value));
    }
  } catch {
    return map;
  }
  return map;
}
