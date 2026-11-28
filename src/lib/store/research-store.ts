import { get, put } from "@vercel/blob";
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
import { extractIntakeFromCrawl, hasFirecrawlCredentials } from "../providers/firecrawl";
import { hasDataForSeoCredentials } from "../providers/dataforseo";
import { hasOpenAiCredentials } from "../providers/openai";

const DATA_DIR = path.join(process.cwd(), ".data");
const SESSION_PATH = path.join(DATA_DIR, "research-session.json");
const BLOB_PATH = "research-session.json";

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

declare global {
  // eslint-disable-next-line no-var
  var __aiKeywordsResearchSession: ResearchSession | undefined;
}

function liveProvidersConfigured() {
  return (
    hasFirecrawlCredentials() ||
    hasOpenAiCredentials() ||
    hasDataForSeoCredentials()
  );
}

function createEmptySession(): ResearchSession {
  const now = new Date().toISOString();
  return {
    id: "session_empty",
    updatedAt: now,
    brand: {
      id: "brand_empty",
      name: "Your brand",
      website: "",
      topic: "No research yet",
      positioning: "",
      competitors: [],
      createdAt: now,
    },
    prompts: [],
    mentions: [],
    citations: [],
    opportunities: [],
    sovHistory: [],
    rankingHistory: [],
    sentiment: [],
    trendSeries: [],
    seed: { website: "", brandName: "", topic: "" },
    intake: null,
    sources: {
      crawl: "mock",
      discovery: "mock",
      enrichment: "mock",
      visibility: "mock",
      opportunities: "heuristic",
    },
    notes: [],
  };
}

function createSeedSession(): ResearchSession {
  if (liveProvidersConfigured()) return createEmptySession();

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

let readInFlight: Promise<ResearchSession> | null = null;

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readBlobSession(): Promise<ResearchSession | null> {
  if (!blobEnabled()) return null;
  const result = await get(BLOB_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const raw = await new Response(result.stream).text();
  return JSON.parse(raw) as ResearchSession;
}

async function writeBlobSession(session: ResearchSession) {
  if (!blobEnabled()) return;
  await put(BLOB_PATH, JSON.stringify(session), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

async function readFileSession(): Promise<ResearchSession | null> {
  try {
    const raw = await fs.readFile(SESSION_PATH, "utf8");
    return JSON.parse(raw) as ResearchSession;
  } catch {
    return null;
  }
}

async function loadResearchSession(): Promise<ResearchSession> {
  if (!blobEnabled() && globalThis.__aiKeywordsResearchSession) {
    return globalThis.__aiKeywordsResearchSession;
  }

  const stored = (await readBlobSession()) ?? (await readFileSession());
  if (stored) {
    if (stored.id === "session_seed" && liveProvidersConfigured()) {
      return writeResearchSession(createEmptySession());
    }
    globalThis.__aiKeywordsResearchSession = stored;
    return stored;
  }

  return writeResearchSession(createSeedSession());
}

export async function readResearchSession(): Promise<ResearchSession> {
  if (!readInFlight) {
    readInFlight = loadResearchSession().finally(() => {
      readInFlight = null;
    });
  }
  return structuredClone(await readInFlight);
}

export async function writeResearchSession(
  session: ResearchSession,
): Promise<ResearchSession> {
  const next: ResearchSession = {
    ...session,
    updatedAt: new Date().toISOString(),
  };
  globalThis.__aiKeywordsResearchSession = next;
  if (blobEnabled()) {
    await writeBlobSession(next);
  } else {
    await ensureDataDir();
    await fs.writeFile(SESSION_PATH, JSON.stringify(next, null, 2), "utf8");
  }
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
