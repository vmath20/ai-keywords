import { promises as fs } from "fs";
import path from "path";
import {
  sampleBrand,
  sampleCitations,
  sampleMentions,
  sampleOpportunities,
  samplePrompts,
  sampleRankingHistory,
  sampleSentiment,
  sampleSovHistory,
  sampleTrendSeries,
} from "../mock-data";
import type { ResearchSession } from "../models";
import { extractIntakeFromCrawl } from "../providers/firecrawl";

const DATA_DIR = path.join(process.cwd(), ".data");
const SESSION_PATH = path.join(DATA_DIR, "research-session.json");

declare global {
  // eslint-disable-next-line no-var
  var __aiKeywordsResearchSession: ResearchSession | undefined;
}

function createSeedSession(): ResearchSession {
  const intake = extractIntakeFromCrawl(
    {
      url: sampleBrand.website,
      title: `${sampleBrand.name} — AI keyword research for modern brands`,
      markdown: [
        `# ${sampleBrand.name}`,
        "",
        sampleBrand.positioning,
        "",
        "## Product",
        sampleBrand.topic,
        "",
        "## Features",
        "- Prompt discovery across ChatGPT, Claude, Gemini, and Perplexity",
        "- Brand and competitor share-of-voice tracking",
        "- Citation analysis for AI answers",
        "- Opportunity scoring with content briefs",
        "",
        "## Audience",
        "- Growth marketers",
        "- SEO teams",
        "- Product marketing managers",
        "",
        "## Use cases",
        "- Map AI-search prompts for a category",
        "- Track whether AI engines recommend your brand",
        "- Generate comparison and FAQ content briefs",
        "",
        "## Positioning",
        sampleBrand.positioning,
        "",
        "## Competitors",
        ...sampleBrand.competitors.map((c) => `- ${c}`),
      ].join("\n"),
      source: "mock",
    },
    { brandName: sampleBrand.name, topic: sampleBrand.topic },
  );

  return {
    id: "session_seed",
    updatedAt: new Date().toISOString(),
    brand: sampleBrand,
    prompts: samplePrompts,
    mentions: sampleMentions,
    citations: sampleCitations,
    opportunities: sampleOpportunities,
    sovHistory: sampleSovHistory,
    rankingHistory: sampleRankingHistory,
    sentiment: sampleSentiment,
    trendSeries: sampleTrendSeries,
    seed: {
      website: sampleBrand.website,
      brandName: sampleBrand.name,
      topic: sampleBrand.topic,
    },
    intake,
    sources: {
      crawl: "mock",
      discovery: "mock",
      enrichment: "mock",
      visibility: "mock",
      opportunities: "heuristic",
    },
  };
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readResearchSession(): Promise<ResearchSession> {
  if (globalThis.__aiKeywordsResearchSession) {
    return structuredClone(globalThis.__aiKeywordsResearchSession);
  }

  try {
    const raw = await fs.readFile(SESSION_PATH, "utf8");
    const parsed = JSON.parse(raw) as ResearchSession;
    globalThis.__aiKeywordsResearchSession = parsed;
    return structuredClone(parsed);
  } catch {
    const seed = createSeedSession();
    await writeResearchSession(seed);
    return structuredClone(seed);
  }
}

export async function writeResearchSession(
  session: ResearchSession,
): Promise<ResearchSession> {
  const next: ResearchSession = {
    ...session,
    updatedAt: new Date().toISOString(),
  };
  globalThis.__aiKeywordsResearchSession = next;
  await ensureDataDir();
  await fs.writeFile(SESSION_PATH, JSON.stringify(next, null, 2), "utf8");
  return structuredClone(next);
}

export async function updateResearchSession(
  patch: Partial<ResearchSession> | ((current: ResearchSession) => ResearchSession),
): Promise<ResearchSession> {
  const current = await readResearchSession();
  const next =
    typeof patch === "function"
      ? patch(current)
      : {
          ...current,
          ...patch,
          sources: { ...current.sources, ...patch.sources },
        };
  return writeResearchSession(next);
}

export function getSessionPathForDebug() {
  return SESSION_PATH;
}
