"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { requireUserId } from "./guard";
import type { Id } from "./_generated/dataModel";

type Page = { url: string; title: string; text: string };

function domainOf(input: string) {
  const withProtocol = /^https?:\/\//i.test(input) ? input.trim() : `https://${input.trim()}`;
  const url = new URL(withProtocol);
  const domain = url.hostname.replace(/^www\./, "").toLowerCase();
  if (!domain.includes(".")) throw new Error("Enter a full website, like example.com.");
  return { origin: url.origin, domain };
}

async function postJson(url: string, body: unknown, headers: Record<string, string>, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return text ? JSON.parse(text) : {};
  } finally {
    clearTimeout(timer);
  }
}

async function brandFromContext(domain: string, notes: string[]) {
  const key = process.env.CONTEXT_DEV_API_KEY?.trim();
  if (!key) {
    notes.push("Context.dev is not configured, so the brand came from the pages.");
    return null;
  }
  try {
    const payload = await postJson(
      "https://api.context.dev/v1/brand/retrieve",
      { type: "by_domain", domain, maxSpeed: true, timeoutMS: 25_000 },
      { Authorization: `Bearer ${key}` },
      28_000,
    );
    const brand = payload.brand ?? {};
    const logos = Array.isArray(brand.logos) ? brand.logos : [];
    const logo =
      logos.find((item: { type?: string; mode?: string; url?: string }) => item.type === "icon" && item.url) ??
      logos.find((item: { url?: string }) => item.url);
    const industry = brand.industries?.eic?.[0];
    return {
      name: String(brand.title ?? "").trim(),
      description: String(brand.description ?? "").replace(/\s+/g, " ").trim(),
      slogan: String(brand.slogan ?? "").replace(/\s+/g, " ").trim(),
      industry: [industry?.industry, industry?.subindustry].filter(Boolean).join(" · "),
      logoUrl: logo?.url as string | undefined,
    };
  } catch {
    notes.push("Context.dev did not return a brand profile.");
    return null;
  }
}

async function pageUrls(origin: string) {
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  const urls = [origin];
  if (!key) return urls;
  try {
    const payload = await postJson(
      "https://api.firecrawl.dev/v1/map",
      { url: origin, limit: 40 },
      { Authorization: `Bearer ${key}` },
      20_000,
    );
    const links: string[] = Array.isArray(payload.links)
      ? payload.links
      : Array.isArray(payload.data)
        ? payload.data
        : [];
    const wanted = /about|pricing|product|feature|blog|customer|solution|platform|docs/i;
    for (const link of links) {
      if (typeof link !== "string" || !wanted.test(link)) continue;
      if (!urls.includes(link)) urls.push(link);
      if (urls.length >= 6) break;
    }
  } catch {
    return urls;
  }
  return urls;
}

async function scrape(url: string): Promise<Page | null> {
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  if (!key) return null;
  try {
    const payload = await postJson(
      "https://api.firecrawl.dev/v1/scrape",
      { url, formats: ["markdown"], onlyMainContent: true },
      { Authorization: `Bearer ${key}` },
      25_000,
    );
    const markdown = String(payload.data?.markdown ?? "").replace(/\s+/g, " ").trim();
    if (!markdown) return null;
    return {
      url,
      title: String(payload.data?.metadata?.title ?? url),
      text: markdown.slice(0, 3500),
    };
  } catch {
    return null;
  }
}

function asList(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).replace(/\s+/g, " ").trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

async function extractProfile(input: {
  domain: string;
  brand: Awaited<ReturnType<typeof brandFromContext>>;
  pages: Page[];
}) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) throw new Error("OPENROUTER_API_KEY is not set on the Convex deployment.");
  const pages = input.pages
    .map((page) => `URL: ${page.url}\n${page.text}`)
    .join("\n\n")
    .slice(0, 12000);
  const response = await postJson(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      max_tokens: 1800,
      messages: [
        {
          role: "system",
          content: [
            "Extract a company profile from the pages. Return JSON only.",
            "Stay inside this company's actual product. Do not invent a different industry.",
            '{"name":"","description":"","features":[],"valueProposition":"","industry":"","keywords":[],"audiences":[{"title":"","description":""}],"competitors":[{"name":"","domain":""}]}',
            "description is 2-4 sentences a buyer would recognize.",
            "features are short product capabilities, 4 to 8.",
            "keywords are phrases buyers use, not the brand name, 6 to 12.",
            "audiences are job titles with one sentence each, up to 4.",
            "competitors are real companies in the same category, up to 5, with a bare domain.",
          ].join(" "),
        },
        {
          role: "user",
          content: [
            `Domain: ${input.domain}`,
            input.brand?.name ? `Known name: ${input.brand.name}` : "",
            input.brand?.description ? `Known description: ${input.brand.description}` : "",
            input.brand?.industry ? `Known industry: ${input.brand.industry}` : "",
            pages ? `Pages:\n${pages}` : "No page text was available.",
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ],
    },
    {
      Authorization: `Bearer ${key}`,
      "HTTP-Referer": "https://ai-keywords-mu.vercel.app",
      "X-Title": "Keyword Ninja",
    },
    30_000,
  );
  const content = String(response.choices?.[0]?.message?.content ?? "");
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("The model did not return a profile.");
  const parsed = asRecord(JSON.parse(content.slice(start, end + 1)));
  const audiences = (Array.isArray(parsed.audiences) ? parsed.audiences : [])
    .map((item) => {
      const row = asRecord(item);
      return {
        title: String(row.title ?? "").replace(/\s+/g, " ").trim(),
        description: String(row.description ?? "").replace(/\s+/g, " ").trim(),
      };
    })
    .filter((item) => item.title && item.description)
    .slice(0, 5);
  const competitors = (Array.isArray(parsed.competitors) ? parsed.competitors : [])
    .map((item) => {
      const row = asRecord(item);
      return {
        name: String(row.name ?? "").replace(/\s+/g, " ").trim(),
        domain: String(row.domain ?? "").replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].trim(),
      };
    })
    .filter((item) => item.name)
    .slice(0, 5);
  return {
    name: String(parsed.name ?? input.brand?.name ?? input.domain).trim(),
    description: String(parsed.description ?? input.brand?.description ?? "").replace(/\s+/g, " ").trim(),
    features: asList(parsed.features).slice(0, 8),
    valueProposition: String(parsed.valueProposition ?? input.brand?.slogan ?? "").replace(/\s+/g, " ").trim(),
    industry: String(parsed.industry ?? input.brand?.industry ?? "").trim(),
    keywords: asList(parsed.keywords).slice(0, 12),
    audiences,
    competitors,
  };
}

export const readWebsite = action({
  args: { website: v.string() },
  handler: async (ctx, args): Promise<Id<"projects">> => {
    const userId = await requireUserId(ctx);
    const { origin, domain } = domainOf(args.website);
    const notes: string[] = [];
    const [brand, urls] = await Promise.all([brandFromContext(domain, notes), pageUrls(origin)]);
    const pages = (await Promise.all(urls.map((url) => scrape(url)))).filter((page): page is Page => Boolean(page));
    if (pages.length === 0 && !brand?.description) {
      throw new Error("Could not read this website. Check Firecrawl and Context.dev on the Convex deployment.");
    }
    if (pages.length === 0) notes.push("The homepage could not be scraped, so the profile uses the brand record.");
    const profile = await extractProfile({ domain, brand, pages });
    if (profile.description.length < 20) {
      throw new Error("The pages did not produce a usable company description.");
    }
    if (brand?.logoUrl) {
      await ctx.runMutation(internal.logos.save, {
        domain,
        logoUrl: brand.logoUrl,
        name: brand.name,
      });
    }
    const projectId = await ctx.runMutation(internal.projects.upsertIntake, {
      userId,
      website: origin,
      domain,
      ...profile,
      logoUrl: brand?.logoUrl,
      notes,
    });
    return projectId;
  },
});
