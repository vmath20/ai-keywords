"use server";

import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import { authNext } from "@/lib/auth-server";
import { crawlWebsite, hasFirecrawlCredentials } from "@/lib/providers/firecrawl";
import { postJson } from "@/lib/providers/http";
import { siteOrigin } from "@/lib/pending-site";

export type RedditCommunity = {
  name: string;
  why: string;
  mentions: number;
};

export type RedditPost = {
  id: string;
  title: string;
  url: string;
  subreddit: string;
  author: string | null;
  score: number | null;
  comments: number | null;
  query: string;
  excerpt: string;
  draft?: string;
};

export type RedditComment = {
  id: string;
  excerpt: string;
  url: string;
  subreddit: string;
  postTitle: string;
  postExcerpt?: string;
  author: string | null;
  votes: number | null;
  query: string;
  draft?: string;
};

export type RedditReport = {
  domain: string;
  name: string;
  summary: string;
  users: string[];
  queries: string[];
  communities: RedditCommunity[];
  posts: RedditPost[];
  comments: RedditComment[];
  runId: string | null;
};

const SKIP_SUBS = new Set([
  "worldnews",
  "news",
  "politics",
  "pics",
  "funny",
  "videos",
  "memes",
  "todayilearned",
  "nottheonion",
  "publicfreakout",
]);

type ProductRead = {
  name: string;
  summary: string;
  users: string[];
  queries: string[];
};

type RawPost = {
  id: string;
  title: string;
  url: string;
  subreddit: string;
  author: string | null;
  score: number | null;
  comments: number | null;
  text: string;
  query: string;
};

type RawComment = {
  id: string;
  excerpt: string;
  url: string;
  subreddit: string;
  postTitle: string;
  postExcerpt: string;
  author: string | null;
  votes: number | null;
  query: string;
};

export async function findPlaces(input: string): Promise<RedditReport> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before looking up a domain.");
  const tregKey = process.env.TREG_TOKEN;
  if (!tregKey) throw new Error("Reddit lookup is not configured.");

  const { domain, origin } = siteOrigin(input);
  const [brand, products, page] = await Promise.all([
    contextPost("/brand/retrieve", { type: "by_domain", domain, maxSpeed: true, timeoutMS: 20_000 }),
    contextPost("/brand/ai/products", { domain, maxProducts: 4, timeoutMS: 20_000 }),
    readPage(origin),
  ]);

  const source = describeSite(domain, brand, products, page);
  if (!source.trim()) throw new Error(`Nothing readable came back for ${domain}.`);

  const product = await readProduct(domain, source);
  const queries = product.queries.length ? product.queries : [product.name || domain];
  const [posts, comments] = await Promise.all([
    searchPosts(tregKey, queries),
    searchComments(tregKey, queries),
  ]);
  const picked = rankPlaces(queries, posts, comments);
  const report = {
    domain,
    name: product.name || domain,
    summary: product.summary,
    users: product.users,
    queries,
    communities: picked.communities,
    posts: picked.posts,
    comments: picked.comments,
  };
  const runId = await saveRun(token, report);
  return { ...report, runId };
}

async function contextPost(path: string, body: unknown) {
  const key = process.env.CONTEXT_DEV_API_KEY?.trim();
  if (!key) return null;
  try {
    return await postJson<Record<string, unknown>>(`https://api.context.dev/v1${path}`, body, {
      headers: { Authorization: `Bearer ${key}` },
      timeoutMs: 22_000,
    });
  } catch {
    return null;
  }
}

async function readPage(origin: string) {
  if (!hasFirecrawlCredentials()) return "";
  try {
    const crawl = await crawlWebsite(origin);
    return crawl.source === "firecrawl" ? crawl.markdown.slice(0, 6000) : "";
  } catch {
    return "";
  }
}

function describeSite(domain: string, brand: Record<string, unknown> | null, products: Record<string, unknown> | null, page: string) {
  const profile = asRecord(brand?.brand);
  const list = Array.isArray(products?.products) ? products.products : [];
  const lines: string[] = [`Domain: ${domain}`];
  const title = text(profile?.title);
  const description = text(profile?.description);
  const slogan = text(profile?.slogan);
  if (title) lines.push(`Name: ${title}`);
  if (description) lines.push(`Description: ${description}`);
  if (slogan) lines.push(`Slogan: ${slogan}`);
  const eic = asRecord(profile?.industries)?.eic;
  const first = asRecord(Array.isArray(eic) ? eic[0] : null);
  const label = [text(first?.industry), text(first?.subindustry)].filter(Boolean).join(" / ");
  if (label) lines.push(`Industry: ${label}`);
  for (const item of list.slice(0, 4)) {
    const product = asRecord(item);
    if (!product) continue;
    const name = text(product.name);
    const about = text(product.description);
    const features = strings(product.features).slice(0, 6);
    const audience = strings(product.target_audience).slice(0, 6);
    if (name) lines.push(`Product: ${name}`);
    if (about) lines.push(about);
    if (features.length) lines.push(`Features: ${features.join("; ")}`);
    if (audience.length) lines.push(`Audience: ${audience.join("; ")}`);
  }
  if (page) lines.push(`Homepage:\n${page}`);
  return lines.join("\n");
}

async function readProduct(domain: string, source: string): Promise<ProductRead> {
  const fallback: ProductRead = { name: domain, summary: "", users: [], queries: [domain] };
  const parsed = await askModel(
    [
      "Read the site notes and return JSON only.",
      '{"name":"","summary":"","users":[""],"queries":["","","","","","","",""]}',
      "name is the product name from the notes.",
      "summary is one sentence about what it does, using only the notes.",
      "users are the kinds of people the notes say it is for. Leave users empty if the notes do not say.",
      "queries are eight different short Reddit searches a buyer would type when they have the problem this product solves. Cover different wordings of that problem. Do not use the brand name unless the notes say people search for it.",
    ].join(" "),
    source,
    700,
  );
  if (!parsed) return fallback;
  const users = strings(parsed.users).slice(0, 6);
  const queries = strings(parsed.queries).map((query) => query.slice(0, 80)).filter((query) => query.length > 2).slice(0, 8);
  return {
    name: text(parsed.name) || domain,
    summary: text(parsed.summary),
    users,
    queries: queries.length ? queries : fallback.queries,
  };
}

async function searchPosts(key: string, queries: string[]) {
  return gather(key, queries, "posts", (item, query) => {
    const post = readPost(item);
    return post ? { ...post, query } : null;
  });
}

async function searchComments(key: string, queries: string[]) {
  return gather(key, queries, "comments", (item, query) => {
    const comment = readComment(item);
    return comment ? { ...comment, query } : null;
  });
}

async function gather<T extends { id: string; subreddit: string }>(
  key: string,
  queries: string[],
  kind: "posts" | "comments",
  read: (item: unknown, query: string) => T | null,
) {
  const seen = new Set<string>();
  const rows: T[] = [];
  let cursors = queries.map((query) => ({ query, after: "" }));
  for (let page = 0; page < 2 && rows.length < 160 && cursors.length; page += 1) {
    const bodies = await Promise.all(cursors.map((cursor) => reddit(key, {
      query: cursor.query,
      sort: "relevance",
      filter: kind,
      timeframe: "year",
      ...(cursor.after ? { after: cursor.after } : {}),
    })));
    const next: { query: string; after: string }[] = [];
    bodies.forEach((body, index) => {
      const query = cursors[index]?.query ?? "";
      for (const item of asList(body, kind)) {
        const row = read(item, query);
        if (!row || seen.has(row.id) || SKIP_SUBS.has(row.subreddit.toLowerCase())) continue;
        seen.add(row.id);
        rows.push(row);
      }
      const after = text(body?.after);
      if (after) next.push({ query, after });
    });
    cursors = next;
  }
  return rows;
}

function rankPlaces(queries: string[], posts: RawPost[], comments: RawComment[]) {
  const needles = [...new Set(queries.flatMap(tokens))];
  const rankedPosts = posts
    .map((post) => ({ post, score: overlap(`${post.title} ${post.text} ${post.subreddit}`, needles) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || (b.post.score ?? 0) - (a.post.score ?? 0))
    .slice(0, 100)
    .map(({ post }) => ({
      id: post.id,
      title: post.title,
      url: post.url,
      subreddit: post.subreddit,
      author: post.author,
      score: post.score,
      comments: post.comments,
      query: post.query,
      excerpt: snippet(post.text),
    }));
  const rankedComments = comments
    .map((comment) => ({ comment, score: overlap(`${comment.excerpt} ${comment.postTitle} ${comment.subreddit}`, needles) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || (b.comment.votes ?? 0) - (a.comment.votes ?? 0))
    .slice(0, 100)
    .map(({ comment }) => comment);

  const counts = new Map<string, number>();
  for (const post of rankedPosts) bump(counts, post.subreddit);
  for (const comment of rankedComments) bump(counts, comment.subreddit);
  const communities = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 100)
    .map(([name, mentions]) => ({
      name,
      mentions,
      why: `${mentions} matching thread${mentions === 1 ? "" : "s"} in this search.`,
    }));
  return { communities, posts: rankedPosts, comments: rankedComments };
}

function snippet(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= 1200) return clean;
  return `${clean.slice(0, 1197)}…`;
}

export async function draftReply(input: {
  name: string;
  domain: string;
  summary: string;
  users: string[];
  subreddit: string;
  kind: "post" | "comment";
  title: string;
  postText: string;
  commentText: string;
}): Promise<{ fit: boolean; text: string }> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before drafting a reply.");
  const postText = clip(input.postText, 1200);
  const commentText = clip(input.commentText, 1200);
  const notes = [
    `Product name, for a passing mention only: ${clip(input.name, 120)}`,
    `What it does, do not recite this: ${clip(input.summary, 400)}`,
    `Subreddit: r/${clip(input.subreddit, 80)}`,
    `You are replying to a ${input.kind}.`,
    `Post title: ${clip(input.title, 300) || "(none)"}`,
    `Post text: ${postText || "(not available)"}`,
    input.kind === "comment" ? `Comment you are replying to: ${commentText || "(not available)"}` : "",
  ].filter(Boolean).join("\n");
  const parsed = await askModel(
    [
      "Write one Reddit reply as JSON only: {\"fit\":true,\"text\":\"\"}.",
      "Reply to the exact post or comment above. Use a concrete detail from it so the reply only makes sense under that thread.",
      "Sound like a person typing fast. Casual, short, contractions, a little messy. One to three sentences. Under 40 words.",
      "No greeting, no sign-off, no bullets, no link, no emoji, no hashtag. Do not write an essay or a recommendation.",
      "Do not say great question, as someone who, I work on, we built, check out, honestly, or that said.",
      "The product is not the point. If it actually fits what they are talking about, drop the product name once, mid-sentence, then move on. Do not explain it, sell it, or invent a story about using it.",
      "If it does not fit, fit is false and text is one casual sentence on why you would leave the product out.",
    ].join(" "),
    notes,
    180,
    0.9,
  );
  const written = clip(text(parsed?.text), 500);
  if (!written) throw new Error("The draft could not be written.");
  return { fit: parsed?.fit === true, text: written };
}

function clip(value: string, max: number) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function tokens(value: string) {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3 && !STOP.has(word));
}

function overlap(value: string, needles: string[]) {
  if (!needles.length) return 1;
  const words = new Set(tokens(value));
  return needles.filter((needle) => words.has(needle)).length;
}

function bump(counts: Map<string, number>, name: string) {
  const key = [...counts.keys()].find((item) => item.toLowerCase() === name.toLowerCase()) ?? name;
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

const STOP = new Set(["this", "that", "with", "from", "your", "have", "what", "when", "where", "which", "would", "could", "about", "into", "just", "they", "them", "their", "been", "were", "will"]);

async function saveRun(token: string, report: Omit<RedditReport, "runId">) {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return null;
  try {
    const client = new ConvexHttpClient(url);
    client.setAuth(token);
    return await client.mutation(api.reddit.save, {
      domain: report.domain,
      name: report.name,
      summary: report.summary,
      users: report.users,
      queries: report.queries,
      communities: report.communities,
      posts: report.posts,
      comments: report.comments,
    });
  } catch {
    return null;
  }
}

async function reddit(key: string, params: Record<string, string>) {
  const url = new URL("https://treg.to/call/scrapecreators.reddit.search.posts");
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  try {
    const response = await fetch(url, {
      headers: { "x-treg-token": key, "x-treg-route-max-cost": "0.02" },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return null;
    return await response.json() as Record<string, unknown>;
  } catch {
    return null;
  }
}

function readPost(value: unknown): Omit<RawPost, "query"> | null {
  const row = asRecord(value);
  if (!row || row.over_18 === true) return null;
  const title = text(row.title);
  const id = text(row.id);
  if (!title || !id) return null;
  const subreddit = typeof row.subreddit === "string" ? row.subreddit : text(asRecord(row.subreddit)?.name);
  if (!subreddit) return null;
  return {
    id,
    title,
    url: redditUrl(text(row.url), text(row.permalink)),
    subreddit,
    author: text(row.author) || null,
    score: number(row.score) ?? number(row.ups),
    comments: number(row.num_comments),
    text: text(row.selftext),
  };
}

function readComment(value: unknown): Omit<RawComment, "query"> | null {
  const row = asRecord(value);
  if (!row) return null;
  const sub = asRecord(row.subreddit);
  if (sub?.nsfw === true) return null;
  const body = text(row.body).replace(/\s+/g, " ").trim();
  const id = text(row.id);
  const subreddit = text(sub?.name);
  if (body.length < 40 || !id || !subreddit) return null;
  const post = asRecord(row.post);
  return {
    id,
    excerpt: snippet(body),
    url: redditUrl(text(row.url), text(row.permalink)),
    subreddit,
    postTitle: text(post?.title),
    postExcerpt: snippet(text(post?.selftext) || text(post?.body) || text(post?.text)),
    author: text(row.author) || null,
    votes: number(row.votes),
  };
}

function redditUrl(url: string, permalink: string) {
  if (url.startsWith("http")) return url;
  if (permalink.startsWith("/")) return `https://www.reddit.com${permalink}`;
  return url || (permalink ? `https://www.reddit.com${permalink}` : "");
}

async function askModel(system: string, user: string, maxTokens: number, temperature = 0.1) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) return null;
  try {
    const response = await postJson<{ choices?: Array<{ message?: { content?: string } }> }>(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
        temperature,
        response_format: { type: "json_object" },
        max_tokens: maxTokens,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${key}`,
          "HTTP-Referer": process.env.SITE_URL?.trim() || "https://ai-keywords-mu.vercel.app",
          "X-Title": "Reddit Ninja",
        },
        timeoutMs: 18_000,
      },
    );
    return parseJson(response.choices?.[0]?.message?.content ?? "");
  } catch {
    return null;
  }
}

function parseJson(content: string) {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    const value = JSON.parse(content.slice(start, end + 1)) as unknown;
    return asRecord(value);
  } catch {
    return null;
  }
}

function asList(body: Record<string, unknown> | null, key: string) {
  if (!body) return [];
  const direct = body[key];
  if (Array.isArray(direct)) return direct;
  const output = asRecord(body.output);
  const nested = output?.[key];
  return Array.isArray(nested) ? nested : [];
}

function strings(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map(text).filter(Boolean);
}

function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function number(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}
