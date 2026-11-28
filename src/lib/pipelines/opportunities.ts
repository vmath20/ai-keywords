import type {
  Brand,
  ContentFormat,
  Intent,
  LlmSource,
  Mention,
  Opportunity,
  Prompt,
} from "../models";
import { hashString } from "../hash";
import {
  attachBriefsToOpportunities,
  generateOpportunityBriefs,
} from "../providers/openai";

const INTENT_WEIGHT: Record<Intent, number> = {
  transactional: 1,
  comparison: 0.95,
  commercial: 0.9,
  informational: 0.7,
  navigational: 0.4,
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function visibilityGapForPrompt(
  prompt: Prompt,
  brand: Brand,
  mentions: Mention[],
): { gap: number; reason: string; competitorWins: string[] } {
  const brandMentions = mentions.filter(
    (m) => m.promptId === prompt.id && m.brandName === brand.name,
  );
  const competitorMentions = mentions.filter(
    (m) =>
      m.promptId === prompt.id &&
      m.mentioned &&
      brand.competitors.includes(m.brandName),
  );

  const bestBrandPosition = brandMentions
    .filter((m) => m.mentioned && m.position != null)
    .map((m) => m.position as number)
    .sort((a, b) => a - b)[0];

  const competitorWins = Array.from(
    new Set(
      competitorMentions
        .filter((m) => m.position != null && m.position <= 2)
        .map((m) => m.brandName),
    ),
  );

  if (bestBrandPosition == null) {
    return {
      gap: 95,
      reason: `${brand.name} is missing from AI answers for this prompt.`,
      competitorWins,
    };
  }

  if (bestBrandPosition >= 3) {
    return {
      gap: 75,
      reason: `${brand.name} appears at position ${bestBrandPosition}; competitors often rank higher.`,
      competitorWins,
    };
  }

  if (bestBrandPosition === 2) {
    return {
      gap: 55,
      reason: `${brand.name} is often second; a focused brief can push first-mention wins.`,
      competitorWins,
    };
  }

  return {
    gap: 25,
    reason: `${brand.name} already earns first/early mentions — maintain with supporting content.`,
    competitorWins,
  };
}

export function scorePromptOpportunity(
  prompt: Prompt,
  brand: Brand,
  mentions: Mention[],
): number {
  const demandNorm = clamp((prompt.demand / 10000) * 100);
  const { gap } = visibilityGapForPrompt(prompt, brand, mentions);
  const intentScore = INTENT_WEIGHT[prompt.intent] * 100;
  const competition = clamp(100 - prompt.difficulty);

  return Math.round(
    demandNorm * 0.35 + gap * 0.35 + intentScore * 0.2 + competition * 0.1,
  );
}

function pickFormat(prompt: Prompt, gap: number): ContentFormat {
  if (prompt.intent === "comparison") return "comparison";
  if (prompt.intent === "transactional" || /pricing|buy|plans/.test(prompt.text)) {
    return "landing";
  }
  if (prompt.intent === "informational" && gap >= 70) return "faq";
  return "blog";
}

export async function buildOpportunities(input: {
  brand: Brand;
  prompts: Prompt[];
  mentions: Mention[];
}): Promise<{
  prompts: Prompt[];
  opportunities: Opportunity[];
  source: LlmSource | "heuristic";
}> {
  const scoredPrompts = input.prompts.map((prompt) => ({
    ...prompt,
    opportunity: scorePromptOpportunity(prompt, input.brand, input.mentions),
  }));

  const ranked = [...scoredPrompts].sort(
    (a, b) => b.opportunity - a.opportunity,
  );

  const byCluster = new Map<string, Prompt[]>();
  for (const prompt of ranked) {
    const list = byCluster.get(prompt.cluster) ?? [];
    list.push(prompt);
    byCluster.set(prompt.cluster, list);
  }

  const draft = Array.from(byCluster.entries())
    .map(([cluster, prompts]) => {
      const top = prompts.slice(0, 3);
      const lead = top[0];
      const gapInfo = visibilityGapForPrompt(lead, input.brand, input.mentions);
      const format = pickFormat(lead, gapInfo.gap);
      const score = Math.round(
        top.reduce((sum, p) => sum + p.opportunity, 0) / top.length,
      );

      return {
        id: `opp_${hashString(`${cluster}:${format}`).toString(36)}`,
        title:
          format === "comparison"
            ? `Publish ${input.brand.name} comparison for ${cluster}`
            : format === "faq"
              ? `FAQ hub for ${cluster}`
              : format === "landing"
                ? `Landing page for ${cluster}`
                : `Own the ${cluster} recommendation cluster`,
        format,
        promptIds: top.map((p) => p.id),
        cluster,
        opportunityScore: score,
        gapReason: gapInfo.reason,
        brief: {
          headline: "",
          angle: "",
          targetAudience: "",
          outline: [],
          mustMention: [],
          competitorWins: gapInfo.competitorWins,
          cta: "",
        },
        promptTexts: top.map((p) => p.text),
        competitorWins: gapInfo.competitorWins,
      };
    })
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, 6);

  const { briefs, source } = await generateOpportunityBriefs({
    brand: input.brand,
    opportunities: draft.map((item) => ({
      title: item.title,
      format: item.format,
      cluster: item.cluster,
      promptTexts: item.promptTexts,
      gapReason: item.gapReason,
      competitorWins: item.competitorWins,
    })),
  });

  const opportunities = attachBriefsToOpportunities(
    draft.map(({ promptTexts: _promptTexts, competitorWins: _wins, ...rest }) => rest),
    briefs,
  );

  return {
    prompts: scoredPrompts,
    opportunities,
    source: source === "mock" ? "heuristic" : source,
  };
}
