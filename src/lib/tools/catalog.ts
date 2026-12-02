export const toolCatalog = [
  {
    slug: "audience",
    name: "Audience map",
    detail: "The communities already talking about a product or a problem.",
    chip: "Map",
    size: "feature",
  },
  {
    slug: "trend",
    name: "Mention trend",
    detail: "Whether that conversation is growing, month by month.",
    chip: "Trend",
    size: "feature",
  },
  {
    slug: "best-time",
    name: "Best time",
    detail: "When this month’s top posts went up, in your timezone.",
    chip: "Time",
    size: "feature",
  },
  {
    slug: "compare",
    name: "Compare subs",
    detail: "Members, weekly actives, and contributions side by side.",
    chip: "Compare",
    size: "half",
  },
  {
    slug: "benchmark",
    name: "Score bar",
    detail: "What a strong post scores in a community this month.",
    chip: "Scores",
    size: "half",
  },
  {
    slug: "can-i-post",
    name: "Can I post",
    detail: "Read a community’s public rules against a title or a draft.",
    chip: "Draft",
    size: "half",
  },
  {
    slug: "related",
    name: "Related subs",
    detail: "Nearby communities, with members and this week’s activity.",
    chip: "Subs",
    size: "half",
  },
  {
    slug: "comments",
    name: "Comment search",
    detail: "Find comments, not just posts, that mention a phrase.",
    chip: "Search",
    size: "half",
  },
  {
    slug: "shadowban",
    name: "Shadowban check",
    detail: "See whether a username is public, suspended, or missing.",
    chip: "Account",
    size: "half",
  },
] as const;

export type ToolSlug = (typeof toolCatalog)[number]["slug"];

export function toolBySlug(slug: string) {
  return toolCatalog.find((tool) => tool.slug === slug) ?? null;
}
