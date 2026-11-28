import { compactVolume } from "./format";
import { MARKETS } from "./markets";
import type { GeoKeyword, GeoMention } from "./types";

export function keywordIsNamed(keyword: GeoKeyword, mentions: GeoMention[]) {
  const needles = [keyword.label, keyword.phrases.US || ""]
    .map((value) => value.toLowerCase().trim())
    .filter((value) => value.length > 2);
  return mentions.some((mention) => {
    if (!mention.brandNamed) return false;
    const question = mention.question.toLowerCase();
    return needles.some((needle) => question.includes(needle));
  });
}

export function scoreReport(keywords: GeoKeyword[], mentions: GeoMention[]) {
  const namedAnswers = mentions.filter((mention) => mention.brandNamed).length;
  const share = mentions.length ? namedAnswers / mentions.length : 0;
  const core = keywords.filter((keyword) => keyword.group === "core");
  const withDemand = core.filter((keyword) => (keyword.volumes.US ?? 0) > 0).length;
  const coverage = core.length ? withDemand / core.length : 0;
  const score = Math.round(share * 70 + coverage * 30);
  const verdict = score >= 70 ? "Strong" : score >= 40 ? "Fair" : "Needs attention";
  return { score, verdict, namedAnswers, share, coverage };
}

export function buildFindings(input: {
  brandName: string;
  category: string;
  keywords: GeoKeyword[];
  mentions: GeoMention[];
  mentionTotal: number;
  competitors: string[];
}) {
  const findings: string[] = [];
  const named = input.mentions.filter((mention) => mention.brandNamed);
  if (input.mentions.length === 0) {
    findings.push(
      `Google AI Overview returned no English questions for “${input.category}” in the US.`,
    );
  } else if (named.length === 0) {
    findings.push(
      `${input.brandName} is named in 0 of ${input.mentions.length} Google AI Overview answers for “${input.category}”. ${input.mentionTotal.toLocaleString("en-US")} questions are indexed.`,
    );
  } else {
    findings.push(
      `${input.brandName} is named in ${named.length} of ${input.mentions.length} Google AI Overview answers for “${input.category}”.`,
    );
  }

  const ranked = [...input.keywords].sort(
    (a, b) => (b.volumes.US ?? 0) - (a.volumes.US ?? 0),
  );
  const top = ranked.find((keyword) => (keyword.volumes.US ?? 0) > 0);
  if (top) {
    const strong = MARKETS.filter((market) => (top.volumes[market.id] ?? 0) >= 100).map(
      (market) => market.name,
    );
    const quiet = MARKETS.filter((market) => (top.volumes[market.id] ?? 0) === 0).map(
      (market) => market.name,
    );
    findings.push(
      `“${top.label}” is the largest US phrase on this board, at ${compactVolume(top.volumes.US ?? 0)} AI searches a month.`,
    );
    if (strong.length > 0) {
      findings.push(
        `That phrase still has demand in ${strong.slice(0, 6).join(", ")}.`,
      );
    }
    if (quiet.length >= 3) {
      findings.push(
        `It has no measured AI volume in ${quiet.slice(0, 4).join(", ")}.`,
      );
    }
  } else {
    findings.push("None of these phrases have measured AI search volume in the US.");
  }

  const competitorHits = new Map<string, number>();
  for (const mention of input.mentions) {
    for (const name of mention.competitorsNamed) {
      competitorHits.set(name, (competitorHits.get(name) ?? 0) + 1);
    }
  }
  const leader = [...competitorHits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (leader && leader[1] > named.length) {
    findings.push(
      `${leader[0]} shows up in ${leader[1]} of those answers, more often than ${input.brandName}.`,
    );
  } else if (input.competitors.length > 0 && named.length === 0) {
    findings.push(
      `Competitors checked against the answers: ${input.competitors.slice(0, 4).join(", ")}.`,
    );
  }

  const idea = input.keywords
    .filter((keyword) => keyword.group === "idea" && (keyword.volumes.US ?? 0) > 0 && !keyword.named)
    .sort((a, b) => (b.volumes.US ?? 0) - (a.volumes.US ?? 0))[0];
  if (idea) {
    findings.push(
      `“${idea.label}” is an open idea: ${compactVolume(idea.volumes.US ?? 0)} US AI searches, and ${input.brandName} is not named on a matching AI Overview.`,
    );
  }

  return findings.slice(0, 6);
}
