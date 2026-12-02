"use server";

import { AsyncLocalStorage } from "node:async_hooks";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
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
  features: string[];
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
  features: string[];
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

const spendStore = new AsyncLocalStorage<{ micro: number }>();

function noteMicro(micro: number) {
  if (!Number.isFinite(micro) || micro <= 0) return;
  const box = spendStore.getStore();
  if (box) box.micro += Math.round(micro);
}

function noteResponse(response: Response) {
  noteMicro(Number(response.headers.get("x-treg-cost-micro")));
}

async function commitSpend(token: string, micro: number) {
  if (!token || micro <= 0) return;
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return;
  try {
    const client = new ConvexHttpClient(url);
    client.setAuth(token);
    await client.mutation(api.reddit.addSpend, { micro: Math.round(micro) });
  } catch (caught) {
    console.error(caught);
  }
}

async function tracked<T>(token: string, run: () => Promise<T>) {
  const box = { micro: 0 };
  try {
    return await spendStore.run(box, run);
  } finally {
    await commitSpend(token, box.micro);
  }
}

export async function findPlaces(input: string): Promise<RedditReport> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before looking up a domain.");
  return tracked(token, () => lookupPlaces(token, input));
}

async function lookupPlaces(token: string, input: string): Promise<RedditReport> {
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
  const features = product.features;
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
    features,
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
  const fallback: ProductRead = { name: domain, summary: "", users: [], queries: [domain], features: [] };
  const parsed = await askModel(
    [
      "Read the site notes and return JSON only.",
      '{"name":"","summary":"","features":[""],"users":[""],"queries":["","","","","","","",""]}',
      "name is the product name from the notes.",
      "summary is one sentence about what it does, using only the notes.",
      "features are up to six short things the notes say the product actually does. Leave features empty if the notes do not name any.",
      "users are the kinds of people the notes say it is for. Leave users empty if the notes do not say.",
      "queries are eight different short Reddit searches a buyer would type when they have the problem this product solves. Cover different wordings of that problem. Do not use the brand name unless the notes say people search for it.",
    ].join(" "),
    source,
    700,
  );
  if (!parsed) return fallback;
  const users = strings(parsed.users).slice(0, 6);
  const features = strings(parsed.features).map((item) => item.slice(0, 80)).slice(0, 6);
  const queries = strings(parsed.queries).map((query) => query.slice(0, 80)).filter((query) => query.length > 2).slice(0, 8);
  return {
    name: text(parsed.name) || domain,
    summary: text(parsed.summary),
    users,
    features,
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
  maxPages = 2,
  options?: { sort?: string; timeframe?: string },
) {
  const seen = new Set<string>();
  const rows: T[] = [];
  let cursors = queries.map((query) => ({ query, after: "" }));
  for (let page = 0; page < maxPages && rows.length < 160 && cursors.length; page += 1) {
    const bodies = await Promise.all(cursors.map((cursor) => reddit(key, {
      query: cursor.query,
      sort: options?.sort ?? "relevance",
      filter: kind,
      timeframe: options?.timeframe ?? "year",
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
  features?: string[];
  users: string[];
  subreddit: string;
  kind: "post" | "comment";
  title: string;
  postText: string;
  commentText: string;
}): Promise<{ fit: boolean; text: string; note: string }> {
  const token = await authNext?.convexAuthNextjsAccessToken();
  if (!token) throw new Error("Sign in before drafting a reply.");
  return tracked(token, async () => {
  const tregKey = process.env.TREG_TOKEN;
  const saved = await loadDraftContext(token, input.domain);
  const summary = saved?.summary || input.summary;
  const features = saved?.features.length ? saved.features : input.features ?? [];
  const name = saved?.name || input.name;
  const subreddit = input.subreddit.replace(/^r\//i, "").trim();
  const room = tregKey ? await subredditRoom(tregKey, subreddit) : { rules: "", voice: "" };
  const postText = clip(input.postText, 1200);
  const commentText = clip(input.commentText, 1200);
  const notes = [
    `Product name: ${clip(name, 120)}`,
    `What it does, for your understanding only: ${clip(summary, 500)}`,
    features.length ? `Features you may name only when one is the direct answer: ${features.map((item) => clip(item, 80)).join("; ")}` : "",
    saved?.rules ? `The account's reply rules, follow them: ${clip(saved.rules, 1000)}` : "",
    `Subreddit: r/${clip(subreddit, 80)}`,
    room.rules ? `Subreddit rules and description:\n${clip(room.rules, 1500)}` : "No subreddit rules came back. Do not invent any.",
    room.voice ? `Recent posts in that subreddit, match this length and tone:\n${clip(room.voice, 900)}` : "",
    `You are replying to a ${input.kind}.`,
    `Post title: ${clip(input.title, 300) || "(none)"}`,
    `Post text: ${postText || "(not available)"}`,
    input.kind === "comment" ? `Comment you are replying to: ${commentText || "(not available)"}` : "",
  ].filter(Boolean).join("\n");
  const parsed = await askModel(
    [
      "Write one Reddit reply as JSON only: {\"fit\":true,\"text\":\"\",\"note\":\"\"}.",
      "First read the subreddit rules. note is one short sentence naming the rule that decides whether a reply is welcome. If no rules came back, note is empty.",
      "If a rule forbids promotion, links, surveys, or this kind of reply, fit is false and text is one casual sentence saying you would not reply. Do not draft around a rule.",
      "When a reply is welcome, answer the exact post or comment. Use a concrete detail from it. Be useful to that person. Two or three sentences, closer to the sample posts than to an ad.",
      "No greeting, no sign-off, no bullets, no link, no emoji, no hashtag.",
      "Do not say great question, as someone who, I work on, we built, check out, honestly, or that said.",
      "Do not pitch. Name the product once, mid-sentence, only when a feature actually answers what they asked. Otherwise leave the product out. Never invent a story about using it.",
      "If the product does not help, fit is false and text is one casual sentence on why you would stay quiet.",
    ].join(" "),
    notes,
    280,
    0.7,
  );
  const written = clip(text(parsed?.text), 500);
  if (!written) throw new Error("The draft could not be written.");
  return { fit: parsed?.fit === true, text: written, note: clip(text(parsed?.note), 220) };
  });
}

const rooms = new Map<string, { at: number; rules: string; voice: string }>();

async function subredditRoom(key: string, subreddit: string) {
  const name = subreddit.replace(/[^A-Za-z0-9_]/g, "");
  if (!name) return { rules: "", voice: "" };
  const cached = rooms.get(name.toLowerCase());
  if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached;
  const [details, feed] = await Promise.all([
    tregGet(key, "scrapecreators.x.v1-reddit-subreddit-details", { subreddit: name }),
    tregPost(key, "treg.reddit.subreddit.posts", { subreddit: name }),
  ]);
  const room = { at: Date.now(), rules: ruleText(details), voice: voiceText(feed) };
  rooms.set(name.toLowerCase(), room);
  return room;
}

function ruleText(body: Record<string, unknown> | null) {
  if (!body) return "";
  const rules = findRules(body).slice(0, 12);
  const about = findAbout(body);
  return [about ? `About: ${about}` : "", ...rules].filter(Boolean).join("\n");
}

function findRules(value: unknown, depth = 0): string[] {
  if (depth > 5 || !value) return [];
  if (Array.isArray(value)) return value.flatMap((item) => findRules(item, depth + 1));
  const row = asRecord(value);
  if (!row) return [];
  const lines: string[] = [];
  for (const [key, child] of Object.entries(row)) {
    if (!/rule/i.test(key) || !Array.isArray(child)) continue;
    for (const item of child) {
      if (typeof item === "string" && item.trim()) {
        lines.push(item.trim());
        continue;
      }
      const rule = asRecord(item);
      if (!rule) continue;
      const title = text(rule.short_name) || text(rule.violation_reason) || text(rule.title) || text(rule.name);
      const description = text(rule.description) || text(rule.description_html);
      const line = [title, description].filter(Boolean).join(": ");
      if (line) lines.push(line);
    }
  }
  if (lines.length) return lines;
  return Object.values(row).flatMap((child) => findRules(child, depth + 1));
}

function findAbout(value: unknown, depth = 0): string {
  if (depth > 5 || !value) return "";
  const row = asRecord(value);
  if (!row) return "";
  const about = text(row.public_description) || text(row.publicDescriptionText) || text(row.publicDescription);
  if (about) return about;
  for (const child of Object.values(row)) {
    const found = findAbout(child, depth + 1);
    if (found) return found;
  }
  return "";
}

function voiceText(body: Record<string, unknown> | null) {
  const rows = asList(body, "posts").slice(0, 6);
  const lines: string[] = [];
  for (const item of rows) {
    const post = readPost(item);
    if (!post) continue;
    const bit = post.text ? `${post.title} — ${post.text.slice(0, 140)}` : post.title;
    lines.push(bit);
  }
  return lines.join("\n");
}

type DraftContext = { name: string; summary: string; features: string[]; rules: string };

async function loadDraftContext(token: string, domain: string): Promise<DraftContext | null> {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return null;
  try {
    const client = new ConvexHttpClient(url);
    client.setAuth(token);
    const [context, settings] = await Promise.all([
      client.query(api.reddit.contextFor, { domain }),
      client.query(api.reddit.settings, {}),
    ]);
    if (!context && !settings.rules) return settings.rules ? { name: "", summary: "", features: [], rules: settings.rules } : null;
    return {
      name: context?.name ?? "",
      summary: context?.summary ?? "",
      features: context?.features ?? [],
      rules: settings.rules,
    };
  } catch {
    return null;
  }
}

export type WatchHit = {
  keyword: string;
  title: string;
  url: string;
  subreddit: string;
  score: number | null;
};

export type SubredditHit = {
  name: string;
  mentions: number;
  title: string;
  url: string;
};

export async function searchSubreddits(prompt: string): Promise<{ subreddits: SubredditHit[]; error: string }> {
  try {
    const token = await authNext?.convexAuthNextjsAccessToken();
    if (!token) return { subreddits: [], error: "Sign in before searching." };
    const tregKey = process.env.TREG_TOKEN;
    if (!tregKey) return { subreddits: [], error: "Reddit lookup is not configured." };
    const query = prompt.replace(/\s+/g, " ").trim().slice(0, 180);
    if (query.length < 2) return { subreddits: [], error: "Describe who you want to find." };
    const subreddits = await tracked(token, async () => {
      const rows = await gather(tregKey, [query], "posts", (item, used) => {
        const post = readPost(item);
        return post ? { ...post, query: used } : null;
      });
      const groups = new Map<string, SubredditHit & { score: number }>();
      for (const post of rows) {
        const key = post.subreddit.toLowerCase();
        const score = post.score ?? 0;
        const current = groups.get(key);
        if (!current) {
          groups.set(key, {
            name: post.subreddit,
            mentions: 1,
            title: post.title,
            url: `https://www.reddit.com/r/${post.subreddit}`,
            score,
          });
          continue;
        }
        current.mentions += 1;
        if (score > current.score) {
          current.score = score;
          current.title = post.title;
        }
      }
      return [...groups.values()]
        .sort((a, b) => b.mentions - a.mentions || b.score - a.score)
        .slice(0, 24)
        .map(({ name, mentions, title, url }) => ({ name, mentions, title, url }));
    });
    return { subreddits, error: "" };
  } catch (caught) {
    console.error(caught);
    return { subreddits: [], error: "The subreddit search failed." };
  }
}

export async function moreSubreddits(runId: string): Promise<{ added: number; error: string; communities: RedditCommunity[] }> {
  try {
    const token = await authNext?.convexAuthNextjsAccessToken();
    if (!token) return { added: 0, error: "Sign in before looking for more subreddits.", communities: [] };
    const tregKey = process.env.TREG_TOKEN;
    if (!tregKey) return { added: 0, error: "Reddit lookup is not configured.", communities: [] };
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) return { added: 0, error: "Reddit lookup is not configured.", communities: [] };
    const client = new ConvexHttpClient(url);
    client.setAuth(token);
    const run = await client.query(api.reddit.get, { runId: runId as Id<"redditRuns"> });
    if (!run) return { added: 0, error: "That lookup is not here.", communities: [] };
    if (run.communities.length >= 400) return { added: 0, error: "This list is full.", communities: [] };
    const have = new Set(run.communities.map((item) => item.name.toLowerCase()));
    const found = await tracked(token, async () => {
      const queries = await moreQueries(run);
      if (!queries.length) return { queries, communities: [] as RedditCommunity[] };
      const counts = new Map<string, { name: string; mentions: number }>();
      const posts = await gather(tregKey, queries, "posts", (item, used) => {
        const post = readPost(item);
        return post ? { ...post, query: used } : null;
      }, 2, { timeframe: "all" });
      addCommunityCounts(counts, posts, have);
      if (counts.size < 4) {
        const comments = await gather(tregKey, queries, "comments", (item, used) => {
          const comment = readComment(item);
          return comment ? { ...comment, query: used } : null;
        }, 1, { timeframe: "all" });
        addCommunityCounts(counts, comments, have);
      }
      if (!counts.size) {
        const extra = backupQueries(run, queries);
        if (extra.length) {
          queries.push(...extra);
          const more = await gather(tregKey, extra, "posts", (item, used) => {
            const post = readPost(item);
            return post ? { ...post, query: used } : null;
          }, 1, { sort: "new", timeframe: "all" });
          addCommunityCounts(counts, more, have);
        }
      }
      return { queries, communities: finishCommunities(counts) };
    });
    const added = await client.mutation(api.reddit.addCommunities, {
      runId: runId as Id<"redditRuns">,
      communities: found.communities,
      queries: found.queries,
    });
    return { added: added ?? 0, error: "", communities: found.communities };
  } catch (caught) {
    console.error(caught);
    return { added: 0, error: "More subreddits could not be found.", communities: [] };
  }
}

async function moreQueries(run: { name: string; summary: string; queries: string[]; users: string[]; features?: string[]; communities: { name: string }[] }) {
  const used = new Set(run.queries.map((query) => query.toLowerCase()));
  const parsed = await askModel(
    [
      "Return JSON only: {\"queries\":[\"\",\"\",\"\",\"\"]}.",
      "queries are four short Reddit searches a person would type when they have this problem.",
      "Aim at communities that are not already listed. Do not repeat a search already used. Do not use the brand name.",
    ].join(" "),
    [
      `Product: ${clip(run.name, 120)}`,
      clip(run.summary, 400),
      run.users.length ? `People: ${run.users.slice(0, 6).join(", ")}` : "",
      run.features?.length ? `Features: ${run.features.slice(0, 6).join("; ")}` : "",
      `Searches already used: ${run.queries.slice(0, 8).join(" | ")}`,
      `Subreddits already found: ${run.communities.slice(0, 40).map((item) => item.name).join(", ")}`,
    ].filter(Boolean).join("\n"),
    220,
    0.4,
  );
  const queries = strings(parsed?.queries)
    .map((query) => query.slice(0, 80))
    .filter((query) => query.length > 2 && !used.has(query.toLowerCase()));
  if (queries.length) return queries.slice(0, 4);
  return backupQueries(run, []);
}

function backupQueries(run: { name: string; summary: string; queries: string[]; users: string[]; features?: string[] }, already: string[]) {
  const used = new Set([...run.queries, ...already].map((query) => query.toLowerCase()));
  const brand = new Set(tokens(run.name));
  const words = tokens(`${run.summary} ${run.users.join(" ")} ${(run.features ?? []).join(" ")}`).filter((word) => !brand.has(word));
  const stems = ["how to", "best way to", "recommend", "struggling with"];
  const made: string[] = [];
  for (const word of words) {
    if (made.length >= 3) break;
    const query = `${stems[made.length] ?? "advice"} ${word}`.slice(0, 80);
    if (used.has(query.toLowerCase())) continue;
    used.add(query.toLowerCase());
    made.push(query);
  }
  return made;
}

function addCommunityCounts(counts: Map<string, { name: string; mentions: number }>, rows: { subreddit: string }[], have: Set<string>) {
  for (const row of rows) {
    const key = row.subreddit.toLowerCase();
    if (!key || have.has(key) || SKIP_SUBS.has(key)) continue;
    const current = counts.get(key);
    if (current) current.mentions += 1;
    else counts.set(key, { name: row.subreddit, mentions: 1 });
  }
}

function finishCommunities(counts: Map<string, { name: string; mentions: number }>): RedditCommunity[] {
  return [...counts.values()]
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 16)
    .map((item) => ({
      name: item.name,
      mentions: item.mentions,
      why: `${item.mentions} matching thread${item.mentions === 1 ? "" : "s"} in this search.`,
    }));
}

export type BoardLink = {
  title: string;
  url: string;
  score: number | null;
  comments: number | null;
};

export type BoardCell = {
  phrase: string;
  subreddit: string;
  posts: number;
  topScore: number | null;
  topComments: number | null;
  links: BoardLink[];
};

export type QuestionBoard = {
  phrases: string[];
  subreddits: string[];
  cells: BoardCell[];
  error: string;
  note: string;
};

export async function mapQuestions(input: string): Promise<QuestionBoard> {
  const empty: QuestionBoard = { phrases: [], subreddits: [], cells: [], error: "", note: "" };
  try {
    const token = await authNext?.convexAuthNextjsAccessToken();
    if (!token) return { ...empty, error: "Sign in before mapping questions." };
    const tregKey = process.env.TREG_TOKEN;
    if (!tregKey) return { ...empty, error: "Reddit lookup is not configured." };
    const seen = new Set<string>();
    const phrases: string[] = [];
    for (const line of input.split(/\n+/)) {
      const phrase = line.replace(/\s+/g, " ").trim().slice(0, 80);
      const key = phrase.toLowerCase();
      if (phrase.length < 2 || seen.has(key)) continue;
      seen.add(key);
      phrases.push(phrase);
      if (phrases.length >= 6) break;
    }
    if (!phrases.length) return { ...empty, error: "Add at least one phrase." };
    return await tracked(token, async () => {
      let failed = 0;
      const groups = await Promise.all(phrases.map(async (phrase) => {
        const body = await reddit(tregKey, { query: phrase, sort: "relevance", filter: "posts", timeframe: "year" });
        const fallback = body ? null : await publicPosts(phrase);
        if (!body && !fallback) failed += 1;
        const posts: BoardLink[] = [];
        const homes: string[] = [];
        const items = body ? asList(body, "posts") : fallback ?? [];
        for (const item of items) {
          const post = readPost(item);
          if (!post || SKIP_SUBS.has(post.subreddit.toLowerCase())) continue;
          homes.push(post.subreddit);
          posts.push({
            title: post.title,
            url: post.url,
            score: post.score,
            comments: post.comments,
          });
        }
        return { phrase, homes, posts };
      }));
      if (failed === phrases.length) return { ...empty, phrases, error: "Reddit search is unavailable right now." };
      const totals = new Map<string, number>();
      for (const group of groups) {
        for (const name of group.homes) bump(totals, name);
      }
      const subreddits = [...totals.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([name]) => name);
      const cells: BoardCell[] = [];
      for (const group of groups) {
        for (const subreddit of subreddits) {
          const matched = group.posts.filter((_, index) => group.homes[index].toLowerCase() === subreddit.toLowerCase());
          if (!matched.length) continue;
          const scores = matched.map((item) => item.score).filter((item): item is number => item !== null);
          const replies = matched.map((item) => item.comments).filter((item): item is number => item !== null);
          cells.push({
            phrase: group.phrase,
            subreddit,
            posts: matched.length,
            topScore: scores.length ? Math.max(...scores) : null,
            topComments: replies.length ? Math.max(...replies) : null,
            links: matched.slice(0, 5),
          });
        }
      }
      const note = failed > 0 ? "Not every phrase returned." : "";
      return { phrases, subreddits, cells, error: "", note };
    });
  } catch (caught) {
    console.error(caught);
    return { phrases: [], subreddits: [], cells: [], error: "The map failed.", note: "" };
  }
}

export async function watchKeywords(): Promise<{ hits: WatchHit[]; error: string }> {
  try {
    const token = await authNext?.convexAuthNextjsAccessToken();
    if (!token) return { hits: [], error: "Sign in before checking keywords." };
    return await tracked(token, async () => {
    const tregKey = process.env.TREG_TOKEN;
    if (!tregKey) return { hits: [], error: "Reddit lookup is not configured." };
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) return { hits: [], error: "" };
    const client = new ConvexHttpClient(url);
    client.setAuth(token);
    const settings = await client.query(api.reddit.settings, {});
    const keywords = settings.keywords.slice(0, 8);
    if (!keywords.length) return { hits: [], error: "" };
    const batches = await Promise.all(keywords.map(async (keyword) => {
      const body = await reddit(tregKey, { query: keyword, sort: "new", filter: "posts", timeframe: "month" });
      const hits: WatchHit[] = [];
      for (const item of asList(body, "posts")) {
        const post = readPost(item);
        if (!post || SKIP_SUBS.has(post.subreddit.toLowerCase())) continue;
        hits.push({
          keyword,
          title: post.title,
          url: post.url,
          subreddit: post.subreddit,
          score: typeof post.score === "number" ? post.score : null,
        });
        if (hits.length >= 4) break;
      }
      return hits;
    }));
    return { hits: batches.flat(), error: "" };
    });
  } catch (caught) {
    console.error(caught);
    return { hits: [], error: "The keyword check failed." };
  }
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
      features: report.features,
      communities: report.communities,
      posts: report.posts,
      comments: report.comments,
    });
  } catch {
    return null;
  }
}

async function tregGet(key: string, endpoint: string, params: Record<string, string>) {
  const url = new URL(`https://treg.to/call/${endpoint}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  return tregFetch(key, url, { method: "GET" });
}

async function tregPost(key: string, endpoint: string, body: Record<string, string>) {
  return tregFetch(key, `https://treg.to/call/${endpoint}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function tregFetch(key: string, url: string | URL, init: RequestInit) {
  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        "x-treg-token": key,
        "x-treg-route-max-cost": "0.02",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    noteResponse(response);
    if (!response.ok) return null;
    return await response.json() as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function publicPosts(phrase: string) {
  const url = new URL("https://api.pullpush.io/reddit/search/submission/");
  url.searchParams.set("q", phrase);
  url.searchParams.set("size", "15");
  url.searchParams.set("sort", "desc");
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json", "user-agent": "RedditNinja/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(22_000),
    });
    if (!response.ok) return null;
    const body = await response.json() as { data?: unknown };
    return Array.isArray(body.data) ? body.data : [];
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
    noteResponse(response);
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
    const response = await postJson<{ choices?: Array<{ message?: { content?: string } }>; usage?: { cost?: number } }>(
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
    if (typeof response.usage?.cost === "number") noteMicro(response.usage.cost * 1_000_000);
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
