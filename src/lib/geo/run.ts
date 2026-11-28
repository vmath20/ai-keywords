import { hashString } from "../hash";
import { crawlWebsite } from "../providers/firecrawl";
import { hasContextCredentials, retrieveBrand } from "../providers/context";
import { normalizeWebsite } from "./format";
import { MARKETS } from "./markets";
import { measureMentions } from "./mentions";
import { planKeywords, localizePhrases, type DraftKeyword } from "./plan";
import { buildFindings, keywordIsNamed, scoreReport } from "./score";
import type { GeoBrand, GeoMention, GeoReport } from "./types";
import { measureVolumes } from "./volume";

type DraftRow = DraftKeyword & { knownVolumes: Record<string, number> };

function mergedVolumes(
  measured: Record<string, number> | undefined,
  known: Record<string, number>,
) {
  const volumes = { ...(measured ?? {}) };
  for (const [market, value] of Object.entries(known)) {
    volumes[market] = Math.max(volumes[market] ?? 0, value);
  }
  return volumes;
}

function englishPhrases(label: string) {
  const phrases: Record<string, string> = {};
  for (const market of MARKETS) phrases[market.id] = label;
  return phrases;
}

function shortenQuestion(question: string) {
  return question.replace(/[?!.]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 72);
}

function keywordsFromReport(planned: DraftKeyword[], mentions: GeoMention[]): DraftRow[] {
  if (mentions.length === 0) {
    return planned.map((keyword) => ({
      ...keyword,
      phrases: englishPhrases(keyword.label),
      knownVolumes: {},
    }));
  }

  const rows: DraftRow[] = [];
  const seen = new Set<string>();
  for (const mention of mentions) {
    const label = shortenQuestion(mention.question);
    const key = label.toLowerCase();
    if (key.length < 3 || seen.has(key)) continue;
    seen.add(key);
    rows.push({
      label,
      group: "core",
      phrases: englishPhrases(label),
      knownVolumes: mention.volume > 0 ? { US: mention.volume } : {},
    });
    if (rows.length >= 8) break;
  }

  for (const keyword of planned) {
    const key = keyword.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      label: keyword.label,
      group: "idea",
      phrases: englishPhrases(keyword.label),
      knownVolumes: {},
    });
    if (rows.filter((row) => row.group === "idea").length >= 6) break;
  }

  return rows;
}

function titleFromDomain(domain: string) {
  const stem = domain.split(".")[0] || domain;
  return stem.charAt(0).toUpperCase() + stem.slice(1);
}

async function loadBrand(domain: string, url: string): Promise<{
  brand: GeoBrand;
  excerpt: string;
  source: "context" | "firecrawl";
  notes: string[];
}> {
  const notes: string[] = [];
  if (hasContextCredentials()) {
    try {
      const brand = await retrieveBrand(domain);
      if (brand.description.length >= 40) {
        return { brand, excerpt: "", source: "context", notes };
      }
      notes.push("Context.dev returned a thin description, so the homepage was read as well.");
      try {
        const page = await readPage(url);
        return {
          brand: {
            ...brand,
            description: brand.description || page.description,
            name: brand.name || page.name,
          },
          excerpt: page.excerpt,
          source: "context",
          notes,
        };
      } catch (error) {
        notes.push(error instanceof Error ? error.message : "The homepage could not be read.");
        return { brand, excerpt: "", source: "context", notes };
      }
    } catch (error) {
      notes.push(
        error instanceof Error ? error.message : "Context.dev brand lookup failed.",
      );
    }
  } else {
    notes.push("CONTEXT_DEV_API_KEY is not set. Falling back to the homepage.");
  }

  const page = await readPage(url);
  return {
    brand: {
      name: page.name,
      description: page.description,
      slogan: "",
      logoUrl: null,
      color: null,
      industry: "",
    },
    excerpt: page.excerpt,
    source: "firecrawl",
    notes,
  };
}

async function readPage(url: string) {
  const crawl = await crawlWebsite(url);
  if (crawl.source !== "firecrawl") {
    throw new Error("The homepage could not be read.");
  }
  const excerpt = crawl.markdown.replace(/\s+/g, " ").trim().slice(0, 2500);
  const description = excerpt.slice(0, 420);
  return {
    name: crawl.title?.split(/[|\-–—]/)[0]?.trim() || titleFromDomain(hostname(url)),
    description,
    excerpt,
  };
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export async function buildGeoReport(websiteInput: string): Promise<GeoReport> {
  const { url, domain } = normalizeWebsite(websiteInput);
  const loaded = await loadBrand(domain, url);
  const plan = await planKeywords({
    brand: loaded.brand,
    domain,
    pageExcerpt: loaded.excerpt,
  });

  const mentionResult = await measureMentions({
    category: plan.category,
    brandName: loaded.brand.name,
    domain,
    competitors: plan.competitors,
  });

  const drafted = keywordsFromReport(plan.keywords, mentionResult.mentions);
  const localized = await localizePhrases(drafted.map((keyword) => keyword.label));
  for (const keyword of drafted) {
    const translated = localized[keyword.label.toLowerCase()] ?? {};
    for (const [market, value] of Object.entries(translated)) {
      if (value) keyword.phrases[market] = value;
    }
  }
  const volumeResult = await measureVolumes(drafted);

  const keywords = drafted.map((keyword, index) => {
    const row = {
      id: `k_${hashString(`${keyword.label}:${index}`).toString(36)}`,
      label: keyword.label,
      group: keyword.group,
      phrases: keyword.phrases,
      volumes: mergedVolumes(volumeResult.volumes[index], keyword.knownVolumes),
      named: false,
    };
    row.named = keywordIsNamed(row, mentionResult.mentions);
    return row;
  });

  const { score, verdict } = scoreReport(keywords, mentionResult.mentions);
  const notes = [...loaded.notes, ...volumeResult.notes];
  if (mentionResult.note) notes.push(mentionResult.note);

  return {
    id: `geo_${hashString(domain).toString(36)}`,
    updatedAt: new Date().toISOString(),
    website: url,
    domain,
    brand: loaded.brand,
    category: plan.category,
    competitors: plan.competitors,
    keywords,
    mentions: mentionResult.mentions,
    mentionTotal: mentionResult.total,
    score,
    verdict,
    findings: buildFindings({
      brandName: loaded.brand.name,
      category: plan.category,
      keywords,
      mentions: mentionResult.mentions,
      mentionTotal: mentionResult.total,
      competitors: plan.competitors,
    }),
    notes,
    sources: {
      brand: loaded.source,
      volume: volumeResult.ok,
      mentions: mentionResult.ok,
    },
  };
}
