export type AccountCheck = {
  username: string;
  status: "visible" | "suspended" | "hidden" | "missing" | "unknown";
  summary: string;
  karma: number | null;
  fromPosts: number | null;
  fromComments: number | null;
  posts: number | null;
  comments: number | null;
  url: string;
  error: string;
};

export type PostRule = { text: string };

export type PostGate = { label: string; detail: string };

export type PostCheck = {
  name: string;
  heading: string;
  subscribers: number | null;
  weeklyActive: number | null;
  perDay: number | null;
  postTypes: string[];
  rules: PostRule[];
  gates: PostGate[];
  issues: string[];
  verdict: string;
  url: string;
  error: string;
};

export type TimedPost = { created: number; score: number };

export type BestTime = {
  name: string;
  subscribers: number | null;
  posts: TimedPost[];
  url: string;
  error: string;
};

export type RelatedSub = {
  name: string;
  subscribers: number | null;
  perDay: number | null;
  why: string;
  url: string;
};

export type RelatedResult = {
  name: string;
  subscribers: number | null;
  perDay: number | null;
  subs: RelatedSub[];
  url: string;
  error: string;
};

export type FoundComment = {
  id: string;
  excerpt: string;
  url: string;
  subreddit: string;
  postTitle: string;
  author: string | null;
  votes: number | null;
};

export type CommentSearch = {
  query: string;
  comments: FoundComment[];
  error: string;
};

export type AudienceBar = {
  name: string;
  posts: number;
  score: number;
  url: string;
};

export type AudienceMap = {
  query: string;
  bars: AudienceBar[];
  sampled: number;
  error: string;
};

export type TrendMonth = { label: string; posts: number };

export type MentionTrend = {
  query: string;
  months: TrendMonth[];
  sampled: number;
  peak: string;
  error: string;
};

export type ComparedSub = {
  name: string;
  subscribers: number | null;
  weeklyActive: number | null;
  perDay: number | null;
  url: string;
};

export type CompareResult = {
  subs: ComparedSub[];
  error: string;
};

export type ScoreBucket = { label: string; posts: number };

export type ScoreSpread = {
  name: string;
  subscribers: number | null;
  url: string;
  median: number | null;
  medianComments: number | null;
  buckets: ScoreBucket[];
  sampled: number;
  error: string;
};

const cache = new Map<string, { at: number; value: unknown }>();

export async function checkAccount(input: string): Promise<AccountCheck> {
  const username = cleanUser(input);
  const empty: AccountCheck = {
    username,
    status: "unknown",
    summary: "",
    karma: null,
    fromPosts: null,
    fromComments: null,
    posts: null,
    comments: null,
    url: username ? `https://www.reddit.com/user/${encodeURIComponent(username)}` : "",
    error: "",
  };
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
    return { ...empty, error: "Enter a username, 3 to 20 letters, numbers, or underscores." };
  }
  return remember(`account:${username.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const body = await tregGet(key, "tikhub.x.reddit-app-fetch-user-profile", { username, need_format: "false" });
    if (!body) return { ...empty, error: "Reddit did not return that account." };
    const node = asRecord(asRecord(body.data)?.redditorInfoByName);
    if (!node) {
      return {
        ...empty,
        status: "missing",
        summary: "No public profile for that name. Either nobody has it, or the account is hidden.",
      };
    }
    const kind = text(node.__typename);
    const suspended = /"(?:isPermanentlySuspended|isSuspended|is_suspended)"\s*:\s*true/.test(JSON.stringify(node));
    if (kind === "UnavailableRedditor" || suspended) {
      return {
        ...empty,
        status: suspended ? "suspended" : "hidden",
        summary: suspended
          ? `u/${username} is suspended.`
          : `u/${username} has a profile, and it is hidden from public view.`,
      };
    }
    if (kind && kind !== "Redditor") {
      return { ...empty, status: "hidden", summary: `u/${username} is not a public profile.` };
    }
    const karma = asRecord(node.karma);
    const stats = asRecord(node.contributionStats);
    return {
      ...empty,
      status: "visible",
      summary: `u/${username} is public.`,
      karma: number(karma?.total),
      fromPosts: number(karma?.fromPosts),
      fromComments: number(karma?.fromComments),
      posts: number(stats?.postCount),
      comments: number(stats?.commentCount),
    };
  });
}

export async function checkPost(input: { subreddit: string; title: string; body: string }): Promise<PostCheck> {
  const name = cleanSub(input.subreddit);
  const title = input.title.replace(/\s+/g, " ").trim().slice(0, 400);
  const draft = input.body.replace(/\r/g, "").trim().slice(0, 4000);
  const empty: PostCheck = {
    name,
    heading: "",
    subscribers: null,
    weeklyActive: null,
    perDay: null,
    postTypes: [],
    rules: [],
    gates: [],
    issues: [],
    verdict: "",
    url: name ? `https://www.reddit.com/r/${encodeURIComponent(name)}` : "",
    error: "",
  };
  if (name.length < 2 || name.length > 21) return { ...empty, error: "Enter a subreddit name." };
  return remember(`post:${name.toLowerCase()}:${title}:${draft}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const [infoBody, detailBody] = await Promise.all([
      tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: name, need_format: "false" }),
      tregGet(key, "scrapecreators.x.v1-reddit-subreddit-details", { subreddit: name }),
    ]);
    const info = readInfo(infoBody);
    if (!info) return { ...empty, error: "No subreddit by that name." };
    const rulesText = [text(asRecord(detailBody)?.rules), text(asRecord(detailBody)?.description), text(asRecord(detailBody)?.submit_text), info.description]
      .filter(Boolean)
      .join("\n");
    const rules = splitRules(text(asRecord(detailBody)?.rules));
    const gates = gatesFrom(rulesText, info);
    const issues = draftIssues(title, draft, rulesText, info.postTypes);
    const wrote = Boolean(title || draft);
    const verdict = !wrote
      ? "Paste a title or a draft to check it against these rules."
      : issues.length
        ? "This draft conflicts with something in the public rules."
        : "Nothing in the public rules conflicts with this draft. A moderator can still remove it.";
    return {
      ...empty,
      name: info.name || name,
      heading: info.heading,
      subscribers: info.subscribers,
      weeklyActive: info.weeklyActive,
      perDay: info.perDay,
      postTypes: info.postTypes,
      rules,
      gates,
      issues,
      verdict,
    };
  });
}

export async function bestTime(input: string): Promise<BestTime> {
  const name = cleanSub(input);
  const empty: BestTime = {
    name,
    subscribers: null,
    posts: [],
    url: name ? `https://www.reddit.com/r/${encodeURIComponent(name)}` : "",
    error: "",
  };
  if (name.length < 2 || name.length > 21) return { ...empty, error: "Enter a subreddit name." };
  return remember(`time:${name.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const [infoBody, posts] = await Promise.all([
      tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: name, need_format: "false" }),
      topPosts(key, name),
    ]);
    const info = readInfo(infoBody);
    if (!info && posts.length === 0) return { ...empty, error: "No subreddit by that name." };
    if (posts.length === 0) return { ...empty, name: info?.name || name, subscribers: info?.subscribers ?? null, error: "No top posts came back for this month." };
    return {
      ...empty,
      name: info?.name || name,
      subscribers: info?.subscribers ?? null,
      posts: posts.map(({ created, score }) => ({ created, score })),
    };
  });
}

export async function relatedSubs(input: string): Promise<RelatedResult> {
  const name = cleanSub(input);
  const empty: RelatedResult = {
    name,
    subscribers: null,
    perDay: null,
    subs: [],
    url: name ? `https://www.reddit.com/r/${encodeURIComponent(name)}` : "",
    error: "",
  };
  if (name.length < 2 || name.length > 21) return { ...empty, error: "Enter a subreddit name." };
  return remember(`related:${name.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const [infoBody, searchBody] = await Promise.all([
      tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: name, need_format: "false" }),
      tregGet(key, "scrapecreators.reddit.search.posts", {
        query: `r/${name}`,
        sort: "relevance",
        filter: "posts",
        timeframe: "year",
      }),
    ]);
    const info = readInfo(infoBody);
    if (!info) return { ...empty, error: "No subreddit by that name." };
    const counts = new Map<string, number>();
    for (const item of asList(searchBody, "posts")) {
      const post = readPost(item);
      if (!post || post.subreddit.toLowerCase() === info.name.toLowerCase()) continue;
      bump(counts, post.subreddit);
    }
    for (const mentioned of mentionedSubs(`${info.description}\n${info.heading}`)) {
      if (mentioned.toLowerCase() === info.name.toLowerCase()) continue;
      if (!counts.has(findKey(counts, mentioned))) counts.set(mentioned, 0);
    }
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
    const details = await Promise.all(ranked.map(async ([subName, mentions]) => {
      const body = await tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: subName, need_format: "false" });
      const next = readInfo(body);
      if (!next || next.nsfw) return null;
      const named = mentionedSubs(`${info.description}\n${info.heading}`).some((item) => item.toLowerCase() === next.name.toLowerCase());
      const why = [
        named ? "Named in the description" : "",
        mentions ? `${mentions} post${mentions === 1 ? "" : "s"} in this search` : "",
      ].filter(Boolean).join(" · ");
      return {
        name: next.name,
        subscribers: next.subscribers,
        perDay: next.perDay,
        why: why || "Shows up next to this community",
        url: `https://www.reddit.com/r/${encodeURIComponent(next.name)}`,
      } satisfies RelatedSub;
    }));
    return {
      ...empty,
      name: info.name,
      subscribers: info.subscribers,
      perDay: info.perDay,
      subs: details.filter((item): item is RelatedSub => item !== null),
    };
  });
}

export async function findComments(input: string): Promise<CommentSearch> {
  const query = input.replace(/\s+/g, " ").trim().slice(0, 120);
  if (query.length < 2) return { query, comments: [], error: "Enter a word or a phrase." };
  return remember(`comments:${query.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { query, comments: [], error: "Reddit lookup is not configured." };
    const body = await tregGet(key, "scrapecreators.reddit.search.posts", {
      query,
      sort: "relevance",
      filter: "comments",
      timeframe: "year",
    });
    if (!body) return { query, comments: [], error: "Reddit did not return a search." };
    const comments: FoundComment[] = [];
    for (const item of asList(body, "comments")) {
      const row = asRecord(item);
      if (!row) continue;
      const sub = asRecord(row.subreddit);
      if (sub?.nsfw === true) continue;
      const excerpt = text(row.body).replace(/\s+/g, " ");
      const id = text(row.id);
      const subreddit = text(sub?.name);
      if (excerpt.length < 20 || !id || !subreddit) continue;
      const post = asRecord(row.post);
      comments.push({
        id,
        excerpt: excerpt.length > 280 ? `${excerpt.slice(0, 277)}…` : excerpt,
        url: redditUrl(text(row.permalink)),
        subreddit,
        postTitle: text(post?.title),
        author: text(row.author) || null,
        votes: number(row.votes),
      });
      if (comments.length >= 12) break;
    }
    return { query, comments, error: "" };
  });
}

export async function audienceMap(input: string): Promise<AudienceMap> {
  const query = phrase(input);
  const empty: AudienceMap = { query, bars: [], sampled: 0, error: "" };
  if (query.length < 2) return { ...empty, error: "Enter a product or a problem." };
  return remember(`audience:${query.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const sample = await samplePosts(key, query);
    if (sample.failed) return { ...empty, error: "Reddit did not return a search." };
    if (!sample.posts.length) return { ...empty, error: "Nothing came back for that." };
    const groups = new Map<string, { name: string; posts: number; score: number }>();
    for (const post of sample.posts) {
      const id = post.subreddit.toLowerCase();
      const current = groups.get(id) ?? { name: post.subreddit, posts: 0, score: 0 };
      current.posts += 1;
      current.score += post.score;
      groups.set(id, current);
    }
    const bars = [...groups.values()]
      .sort((a, b) => b.posts - a.posts || b.score - a.score || a.name.localeCompare(b.name))
      .slice(0, 8)
      .map((bar) => ({
        name: bar.name,
        posts: bar.posts,
        score: bar.score,
        url: `https://www.reddit.com/r/${encodeURIComponent(bar.name)}`,
      }));
    return { query, bars, sampled: sample.posts.length, error: "" };
  });
}

export async function mentionTrend(input: string): Promise<MentionTrend> {
  const query = phrase(input);
  const empty: MentionTrend = { query, months: [], sampled: 0, peak: "", error: "" };
  if (query.length < 2) return { ...empty, error: "Enter a product or a phrase." };
  return remember(`trend:${query.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const sample = await samplePosts(key, query);
    if (sample.failed) return { ...empty, error: "Reddit did not return a search." };
    const dated = sample.posts.filter((post) => post.created !== null);
    if (!dated.length) return { ...empty, error: sample.posts.length ? "These results did not include dates." : "Nothing came back for that." };
    const counts = new Map<number, { label: string; posts: number }>();
    for (const post of dated) {
      const bucket = monthBucket(post.created as number);
      const current = counts.get(bucket.key) ?? { label: bucket.label, posts: 0 };
      current.posts += 1;
      counts.set(bucket.key, current);
    }
    const keys = [...counts.keys()].sort((a, b) => a - b);
    const months: TrendMonth[] = [];
    for (let key = keys[0]; key <= keys[keys.length - 1]; key += 1) {
      const found = counts.get(key);
      months.push(found ?? { label: monthLabel(key), posts: 0 });
    }
    const peak = [...months].sort((a, b) => b.posts - a.posts)[0];
    return {
      query,
      months,
      sampled: dated.length,
      peak: peak ? `${peak.label} has the most posts in this sample (${peak.posts}).` : "",
      error: "",
    };
  });
}

export async function compareSubs(input: string): Promise<CompareResult> {
  const names = subList(input);
  if (names.length < 2) return { subs: [], error: "Enter two or three subreddits, separated by commas." };
  return remember(`compare:${names.map((name) => name.toLowerCase()).join(",")}`, async () => {
    const key = token();
    if (!key) return { subs: [], error: "Reddit lookup is not configured." };
    const details = await Promise.all(names.map(async (name) => {
      const body = await tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: name, need_format: "false" });
      const info = readInfo(body);
      if (!info || info.nsfw) return null;
      return {
        name: info.name,
        subscribers: info.subscribers,
        weeklyActive: info.weeklyActive,
        perDay: info.perDay,
        url: `https://www.reddit.com/r/${encodeURIComponent(info.name)}`,
      } satisfies ComparedSub;
    }));
    const subs = details.filter((item): item is ComparedSub => item !== null);
    if (subs.length < 2) return { subs, error: subs.length ? "Only one of those communities came back." : "None of those communities came back." };
    return { subs, error: "" };
  });
}

export async function scoreSpread(input: string): Promise<ScoreSpread> {
  const name = cleanSub(input);
  const empty: ScoreSpread = {
    name,
    subscribers: null,
    url: name ? `https://www.reddit.com/r/${encodeURIComponent(name)}` : "",
    median: null,
    medianComments: null,
    buckets: [],
    sampled: 0,
    error: "",
  };
  if (name.length < 2 || name.length > 21) return { ...empty, error: "Enter a subreddit name." };
  return remember(`scores:${name.toLowerCase()}`, async () => {
    const key = token();
    if (!key) return { ...empty, error: "Reddit lookup is not configured." };
    const [infoBody, posts] = await Promise.all([
      tregGet(key, "tikhub.x.reddit-app-fetch-subreddit-info", { subreddit_name: name, need_format: "false" }),
      topPosts(key, name),
    ]);
    const info = readInfo(infoBody);
    if (!info && posts.length === 0) return { ...empty, error: "No subreddit by that name." };
    if (posts.length === 0) return { ...empty, name: info?.name || name, subscribers: info?.subscribers ?? null, error: "No top posts came back for this month." };
    const scores = posts.map((post) => post.score);
    const comments = posts.map((post) => post.comments).filter((item): item is number => item !== null);
    return {
      ...empty,
      name: info?.name || name,
      subscribers: info?.subscribers ?? null,
      median: median(scores),
      medianComments: comments.length ? median(comments) : null,
      buckets: [
        { label: "Under 10", posts: scores.filter((score) => score < 10).length },
        { label: "10–49", posts: scores.filter((score) => score >= 10 && score < 50).length },
        { label: "50–99", posts: scores.filter((score) => score >= 50 && score < 100).length },
        { label: "100–499", posts: scores.filter((score) => score >= 100 && score < 500).length },
        { label: "500+", posts: scores.filter((score) => score >= 500).length },
      ],
      sampled: posts.length,
    };
  });
}

async function samplePosts(key: string, query: string) {
  const posts: SamplePost[] = [];
  const seen = new Set<string>();
  let cursor = "";
  for (let page = 0; page < 2 && posts.length < 40; page += 1) {
    const body = await tregGet(key, "scrapecreators.reddit.search.posts", {
      query,
      sort: "top",
      filter: "posts",
      timeframe: "year",
      ...(cursor ? { after: cursor } : {}),
    });
    if (!body) return { posts, failed: page === 0 && posts.length === 0 };
    const rows = asList(body, "posts");
    let added = 0;
    for (const item of rows) {
      const post = readSample(item);
      if (!post || seen.has(post.id)) continue;
      seen.add(post.id);
      posts.push(post);
      added += 1;
    }
    const next = text(body.cursor) || text(body.after);
    if (!next || next === cursor || added === 0) break;
    cursor = next;
  }
  return { posts, failed: false };
}

function readSample(value: unknown): SamplePost | null {
  const row = asRecord(value);
  if (!row || row.over_18 === true || asRecord(row.subreddit)?.nsfw === true) return null;
  const id = text(row.id);
  const subreddit = typeof row.subreddit === "string" ? row.subreddit : text(asRecord(row.subreddit)?.name);
  if (!id || !subreddit) return null;
  return {
    id,
    subreddit,
    score: numeric(row.score) ?? numeric(row.ups) ?? 0,
    created: numeric(row.created_utc) ?? fromIso(text(row.created_at_iso)),
  };
}

type SamplePost = { id: string; subreddit: string; score: number; created: number | null };

async function topPosts(key: string, name: string) {
  let best: RichPost[] = [];
  for (const query of ["the", name]) {
    const posts = await collectPosts(key, name, query);
    if (posts.length > best.length) best = posts;
    if (best.length >= 8) break;
  }
  return best;
}

async function collectPosts(key: string, name: string, query: string) {
  const posts: RichPost[] = [];
  let cursor = "";
  for (let page = 0; page < 3 && posts.length < 21; page += 1) {
    const body = await tregGet(key, "scrapecreators.x.v1-reddit-subreddit-search", {
      subreddit: name,
      query,
      sort: "top",
      timeframe: "month",
      ...(cursor ? { cursor } : {}),
    });
    const rows = asList(body, "posts");
    if (!rows.length) break;
    for (const item of rows) {
      const row = asRecord(item);
      if (!row || row.over_18 === true) continue;
      const created = number(row.created_utc) ?? fromIso(text(row.created_at_iso));
      if (!created) continue;
      posts.push({
        created,
        score: number(row.score) ?? number(row.ups) ?? 0,
        comments: number(row.num_comments),
      });
    }
    const next = text(body?.cursor) || text(body?.after);
    if (!next || next === cursor) break;
    cursor = next;
  }
  return posts;
}

type RichPost = TimedPost & { comments: number | null };

function phrase(input: string) {
  return input.replace(/\s+/g, " ").trim().slice(0, 120);
}

function subList(input: string) {
  const names = input.split(/[,\n]+/).flatMap((part) => part.trim().split(/\s+/)).map(cleanSub);
  return [...new Set(names.filter((name) => name.length >= 2 && name.length <= 21))].slice(0, 3);
}

function monthBucket(created: number) {
  const date = new Date(created * 1000);
  const key = date.getUTCFullYear() * 12 + date.getUTCMonth();
  return { key, label: monthLabel(key) };
}

function monthLabel(key: number) {
  const year = Math.floor(key / 12);
  const month = key % 12;
  return new Date(Date.UTC(year, month, 1)).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function numeric(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

type SubInfo = {
  name: string;
  heading: string;
  description: string;
  subscribers: number | null;
  weeklyActive: number | null;
  perDay: number | null;
  nsfw: boolean;
  kind: string;
  postTypes: string[];
};

function readInfo(body: Record<string, unknown> | null): SubInfo | null {
  const node = asRecord(asRecord(body?.data)?.subredditInfoByName);
  if (!node) return null;
  const kind = text(node.__typename);
  if (kind && kind !== "Subreddit") return null;
  const name = text(node.name);
  if (!name) return null;
  const stats = asRecord(node.communityStats);
  const weekly = number(stats?.weeklyContributionsCount);
  const description = asRecord(node.description);
  const postTypes = Array.isArray(node.allowedPostTypes) ? node.allowedPostTypes.map(text).filter(Boolean) : [];
  return {
    name,
    heading: text(node.title),
    description: [text(node.publicDescriptionText), text(description?.markdown)].filter(Boolean).join("\n"),
    subscribers: number(node.subscribersCount),
    weeklyActive: number(stats?.weeklyActiveUsersCount),
    perDay: weekly === null ? null : Math.round(weekly / 7),
    nsfw: node.isNsfw === true,
    kind: text(node.type),
    postTypes,
  };
}

function gatesFrom(rulesText: string, info: SubInfo) {
  const gates: PostGate[] = [];
  if (info.kind && info.kind !== "PUBLIC") {
    gates.push({ label: "Access", detail: info.kind === "PRIVATE" ? "This community is private." : "This community is restricted to approved members." });
  }
  if (info.nsfw) gates.push({ label: "NSFW", detail: "This community is marked NSFW." });
  if (info.postTypes.length) {
    const labels: Record<string, string> = { LINK: "links", TEXT: "text", IMAGE: "images", VIDEO: "video", GALLERY: "galleries", POLL: "polls" };
    const named = info.postTypes.filter((item) => item !== "SPOILER").map((item) => labels[item] || item.toLowerCase());
    if (named.length) gates.push({ label: "Posts", detail: `Allowed types: ${named.join(", ")}.` });
  }
  const karma = rulesText.match(/(\d[\d,]*)\+?\s*(?:comment |post |combined |total |link )?karma/i);
  if (karma) gates.push({ label: "Karma", detail: `The rules mention ${karma[0].replace(/\s+/g, " ")}.` });
  const age = rulesText.match(/(\d+)\s*(day|week|month|year)s?\s*old/i) || rulesText.match(/account(?:s)?\s+(?:must be |older than |age )?(\d+)\s*(day|week|month|year)s?/i);
  if (age) gates.push({ label: "Account age", detail: `The rules mention ${age[0].replace(/\s+/g, " ")}.` });
  if (/self-?promo|no direct sales|advertisements|promotional posts/i.test(rulesText)) {
    gates.push({ label: "Promotion", detail: "The rules restrict promotion or advertising." });
  }
  const chars = rulesText.match(/at least (\d+) characters/i);
  if (chars) gates.push({ label: "Length", detail: `Submissions need at least ${chars[1]} characters.` });
  return gates;
}

function draftIssues(title: string, body: string, rulesText: string, postTypes: string[]) {
  const issues: string[] = [];
  const draft = `${title}\n${body}`;
  if (title.length > 300) issues.push("The title is over 300 characters.");
  if (title.length > 12 && title === title.toUpperCase()) issues.push("The title is all capitals.");
  const hasLink = /https?:\/\/|\bwww\./i.test(draft);
  const allowsLink = postTypes.length === 0 || postTypes.includes("LINK");
  if (hasLink && !allowsLink) issues.push("This draft has a link, and link posts are not an allowed type.");
  if (hasLink && /no (?:direct )?links/i.test(rulesText)) issues.push("This draft has a link, and the rules say no links.");
  if (/self-?promo|no direct sales|advertisements|promotional posts/i.test(rulesText) && /\b(check out|i built|we built|my (?:app|product|startup|tool|saas)|sign up|discount code)\b/i.test(draft)) {
    issues.push("This reads like a promotion, and the rules restrict that.");
  }
  const chars = rulesText.match(/at least (\d+) characters/i);
  if (chars && body.length > 0 && body.length < Number(chars[1])) {
    issues.push(`The draft is under the ${chars[1]} character minimum in the rules.`);
  }
  return issues;
}

function splitRules(raw: string) {
  if (!raw.trim()) return [];
  const chunks = raw
    .split(/\s*(?=\d{1,2}\s+[A-Z])/)
    .map((chunk) => chunk.replace(/^\d{1,2}\s+/, "").replace(/\s+/g, " ").trim())
    .filter((chunk) => chunk.length > 12);
  const rules = (chunks.length ? chunks : [raw.replace(/\s+/g, " ").trim()]).slice(0, 12);
  return rules.map((text) => ({ text }));
}

function mentionedSubs(value: string) {
  const found = new Set<string>();
  for (const match of value.matchAll(/\/r\/([A-Za-z0-9_]{2,21})/g)) found.add(match[1]);
  return [...found];
}

function readPost(value: unknown) {
  const row = asRecord(value);
  if (!row || row.over_18 === true) return null;
  const subreddit = typeof row.subreddit === "string" ? row.subreddit : text(asRecord(row.subreddit)?.name);
  if (!subreddit) return null;
  return { subreddit };
}

function redditUrl(permalink: string) {
  if (permalink.startsWith("http")) return permalink;
  if (permalink.startsWith("/")) return `https://www.reddit.com${permalink}`;
  return permalink ? `https://www.reddit.com/${permalink}` : "";
}

function cleanUser(input: string) {
  return input.trim().replace(/^\/?u\//i, "").slice(0, 40);
}

function cleanSub(input: string) {
  return input.trim().replace(/^\/?r\//i, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 32);
}

function token() {
  return process.env.TREG_TOKEN?.trim() || "";
}

async function tregGet(key: string, endpoint: string, params: Record<string, string>) {
  const url = new URL(`https://treg.to/call/${endpoint}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  try {
    const response = await fetch(url, {
      headers: { "x-treg-token": key, "x-treg-route-max-cost": "0.03" },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return null;
    return await response.json() as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function remember<T extends { error: string }>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.value as T;
  const value = await load();
  if (!value.error) cache.set(key, { at: Date.now(), value });
  return value;
}

function bump(counts: Map<string, number>, name: string) {
  const key = findKey(counts, name);
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

function findKey(counts: Map<string, number>, name: string) {
  return [...counts.keys()].find((item) => item.toLowerCase() === name.toLowerCase()) ?? name;
}

function asList(body: Record<string, unknown> | null, key: string) {
  if (!body) return [];
  const direct = body[key];
  return Array.isArray(direct) ? direct : [];
}

function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function number(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function fromIso(value: string) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? Math.floor(time / 1000) : null;
}
