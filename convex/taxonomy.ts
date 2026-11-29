export const CATEGORIES = [
  "Best product recommendations",
  "Product comparisons",
  "Competitor comparisons",
  "Alternatives to competitors",
  "Industry questions",
  "Specific use cases",
  "Pricing questions",
  "Questions for specific customer segments",
  "Problem-solving questions",
  "Purchase-intent queries",
] as const;

export const INTENTS = [
  { value: "pain", label: "Pain point" },
  { value: "exploring", label: "Exploring options" },
  { value: "ready", label: "Ready to buy" },
  { value: "comparing", label: "Comparing" },
  { value: "brand", label: "About your brand" },
] as const;

export type IntentValue = (typeof INTENTS)[number]["value"];

export function normalizeQuestion(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
