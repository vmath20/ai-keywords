"use server";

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
  why: string;
};

export type RedditComment = {
  id: string;
  excerpt: string;
  url: string;
  subreddit: string;
  postTitle: string;
  author: string | null;
  votes: number | null;
  why: string;
};

export type RedditReport = {
  domain: string;
  name: string;
  summary: string;
  users: string[];
  communities: RedditCommunity[];
  posts: RedditPost[];
  comments: RedditComment[];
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
};

type RawComment = {
  id: string;
  excerpt: string;
  url: string;
  subreddit: string;
  postTitle: string;
  author: string | null;
  votes: number | null;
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
    searchComments(tregKey, queries.slice(0, 2)),
  ]);
  const picked = await pickPlaces(product, posts, comments);

  return {
    domain,
    name: product.name || domain,
    summary: product.summary,
    users: product.users,
    communities: picked.communities,
    posts: picked.posts,
    comments: picked.comments,
  };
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
      '{"name":"","summary":"","users":[""],"queries":["","",""]}',
      "name is the product name from the notes.",
      "summary is one sentence about what it does, using only the notes.",
      "users are the kinds of people the notes say it is for. Leave users empty if the notes do not say.",
      "queries are three short Reddit searches a buyer would type when they have the problem this product solves. Do not use the brand name unless the notes say people search for it.",
    ].join(" "),
    source,
    700,
  );
  if (!parsed) return fallback;
  const users = strings(parsed.users).slice(0, 6);
  const queries = strings(parsed.queries).map((query) => query.slice(0, 80)).filter((query) => query.length > 2).slice(0, 3);
  return {
    name: text(parsed.name) || domain,
    summary: text(parsed.summary),
    users,
    queries: queries.length ? queries : fallback.queries,
  };
}

async function searchPosts(key: string, queries: string[]) {
  const batches = await Promise.all(queries.map((query) => reddit(key, { query, sort: "relevance", filter: "posts", timeframe: "year" })));
  const seen = new Set<string>();
  const posts: RawPost[] = [];
  for (const body of batches) {
    for (const item of asList(body, "posts")) {
      const post = readPost(item);
      if (!post || seen.has(post.id) || SKIP_SUBS.has(post.subreddit.toLowerCase())) continue;
      seen.add(post.id);
      posts.push(post);
    }
  }
  return posts.slice(0, 18);
}

async function searchComments(key: string, queries: string[]) {
  const batches = await Promise.all(queries.map((query) => reddit(key, { query, sort: "relevance", filter: "comments", timeframe: "year" })));
  const seen = new Set<string>();
  const comments: RawComment[] = [];
  for (const body of batches) {
    for (const item of asList(body, "comments")) {
      const comment = readComment(item);
      if (!comment || seen.has(comment.id) || SKIP_SUBS.has(comment.subreddit.toLowerCase())) continue;
      seen.add(comment.id);
      comments.push(comment);
    }
  }
  return comments.slice(0, 16);
}

async function pickPlaces(product: ProductRead, posts: RawPost[], comments: RawComment[]) {
  const empty = { communities: [] as RedditCommunity[], posts: [] as RedditPost[], comments: [] as RedditComment[] };
  if (!posts.length && !comments.length) return empty;
  const parsed = await askModel(
    [
      "Choose Reddit threads where a person could honestly mention this product because the thread is already about the problem it solves.",
      "Use only the ids and subreddit names in the payload. Drop news, jokes, and threads that only share a word.",
      "Return JSON only.",
      '{"communities":[{"name":"","why":""}],"posts":[{"id":"","why":""}],"comments":[{"id":"","why":""}]}',
      "why is one sentence and must quote a short phrase from that post title or comment.",
      "At most 4 communities, 6 posts, and 5 comments.",
    ].join(" "),
    JSON.stringify({
      product: product.name,
      summary: product.summary,
      users: product.users,
      posts: posts.slice(0, 14).map((post) => ({ id: post.id, subreddit: post.subreddit, title: post.title, text: post.text.slice(0, 280) })),
      comments: comments.slice(0, 12).map((comment) => ({ id: comment.id, subreddit: comment.subreddit, post: comment.postTitle, text: comment.excerpt.slice(0, 280) })),
    }),
    900,
  );

  const postById = new Map(posts.map((post) => [post.id, post]));
  const commentById = new Map(comments.map((comment) => [comment.id, comment]));
  const chosenPosts = uniqueRows(parsed?.posts).flatMap((row) => {
    const post = postById.get(text(row.id));
    const why = text(row.why);
    if (!post || !why) return [];
    return [{ ...post, why }];
  }).slice(0, 6);
  const chosenComments = uniqueRows(parsed?.comments).flatMap((row) => {
    const comment = commentById.get(text(row.id));
    const why = text(row.why);
    if (!comment || !why) return [];
    return [{ ...comment, why }];
  }).slice(0, 5);

  const counts = new Map<string, number>();
  for (const post of chosenPosts) counts.set(post.subreddit, (counts.get(post.subreddit) ?? 0) + 1);
  for (const comment of chosenComments) counts.set(comment.subreddit, (counts.get(comment.subreddit) ?? 0) + 1);
  const allowed = new Set([...counts.keys()].map((name) => name.toLowerCase()));
  const communities = uniqueRows(parsed?.communities).flatMap((row) => {
    const name = text(row.name).replace(/^r\//i, "");
    const why = text(row.why);
    if (!name || !why || !allowed.has(name.toLowerCase())) return [];
    const mentions = counts.get(name) ?? counts.get([...counts.keys()].find((key) => key.toLowerCase() === name.toLowerCase()) ?? "") ?? 0;
    return [{ name, why, mentions }];
  }).slice(0, 4);

  if (!communities.length) {
    for (const [name, mentions] of [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)) {
      communities.push({ name, why: `${mentions} matching thread${mentions === 1 ? "" : "s"} in this community.`, mentions });
    }
  }

  return { communities, posts: chosenPosts, comments: chosenComments };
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

function readPost(value: unknown): RawPost | null {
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

function readComment(value: unknown): RawComment | null {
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
    excerpt: body.length > 280 ? `${body.slice(0, 277)}…` : body,
    url: redditUrl(text(row.url), text(row.permalink)),
    subreddit,
    postTitle: text(post?.title),
    author: text(row.author) || null,
    votes: number(row.votes),
  };
}

function redditUrl(url: string, permalink: string) {
  if (url.startsWith("http")) return url;
  if (permalink.startsWith("/")) return `https://www.reddit.com${permalink}`;
  return url || (permalink ? `https://www.reddit.com${permalink}` : "");
}

async function askModel(system: string, user: string, maxTokens: number) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) return null;
  try {
    const response = await postJson<{ choices?: Array<{ message?: { content?: string } }> }>(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
        temperature: 0.1,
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

function uniqueRows(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map(asRecord).filter((row): row is Record<string, unknown> => row !== null);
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
