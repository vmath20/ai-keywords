"use client";

import { FormEvent, useMemo, useState } from "react";
import { runAccountCheck, runBestTime, runCommentSearch, runPostCheck, runRelated } from "@/app/tools/actions";
import type { AccountCheck, BestTime, CommentSearch, PostCheck, RelatedResult, TimedPost } from "@/lib/tools/reddit";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ShadowbanTool() {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AccountCheck | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runAccountCheck(username));
    } catch {
      setResult(failedAccount(username));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Account</p>
      <h1>Shadowban check</h1>
      <p className="tool-lead">Type a username. You get whether that profile is public, suspended, or missing. No login.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Username</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="spez" autoComplete="off" required />
        </label>
        <button type="submit" disabled={busy || !username.trim()}>{busy ? "Checking…" : "Check"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-verdict">{result.summary}</p>
          {result.status === "visible" ? (
            <p className="tool-meta">
              {formatCount(result.karma)} karma
              {result.fromPosts !== null ? ` · ${formatCount(result.fromPosts)} from posts` : ""}
              {result.fromComments !== null ? ` · ${formatCount(result.fromComments)} from comments` : ""}
              {result.posts !== null ? ` · ${formatCount(result.posts)} posts` : ""}
              {result.comments !== null ? ` · ${formatCount(result.comments)} comments` : ""}
            </p>
          ) : null}
          {result.url ? <p className="tool-meta"><a href={result.url}>Open the profile</a></p> : null}
          {result.status === "missing" ? <p className="tool-meta">A hidden account and an unused name look the same from the public profile.</p> : null}
        </div>
      ) : null}
    </section>
  );
}

export function CanPostTool() {
  const [subreddit, setSubreddit] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PostCheck | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runPostCheck({ subreddit, title, body }));
    } catch {
      setResult({ ...emptyPost(subreddit), error: "The check failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Subreddit</p>
      <h1>Can I post this here?</h1>
      <p className="tool-lead">Enter a community and, if you have one, a title or draft. The check uses the public rules, not a guess about karma you did not paste.</p>
      <form className="tool-form" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Subreddit</span>
          <input value={subreddit} onChange={(event) => setSubreddit(event.target.value)} placeholder="startups" required />
        </label>
        <label className="reddit-field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="How do you find the first ten users?" />
        </label>
        <label className="reddit-field">
          <span>Draft</span>
          <textarea className="tool-draft" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Optional. Paste the post you want to make." />
        </label>
        <button type="submit" disabled={busy || !subreddit.trim()}>{busy ? "Reading the rules…" : "Check"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-verdict">{result.verdict}</p>
          <p className="tool-meta">
            <a href={result.url}>r/{result.name}</a>
            {result.subscribers !== null ? ` · ${formatCount(result.subscribers)} members` : ""}
            {result.perDay !== null ? ` · about ${formatCount(result.perDay)} contributions a day` : ""}
          </p>
          {result.issues.length ? (
            <ul className="tool-issues">
              {result.issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          ) : null}
          {result.gates.length ? (
            <ul className="tool-gates">
              {result.gates.map((gate) => (
                <li key={gate.label}><strong>{gate.label}</strong> {gate.detail}</li>
              ))}
            </ul>
          ) : null}
          {result.rules.length ? (
            <ol className="tool-rules">
              {result.rules.map((rule) => <li key={rule.text}>{rule.text}</li>)}
            </ol>
          ) : <p className="tool-meta">No written rules came back. Read the sidebar before you post.</p>}
        </div>
      ) : null}
    </section>
  );
}

export function BestTimeTool() {
  const [subreddit, setSubreddit] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<BestTime | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runBestTime(subreddit));
    } catch {
      setResult({ name: subreddit, subscribers: null, posts: [], url: "", error: "The lookup failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Subreddit</p>
      <h1>Best time to post</h1>
      <p className="tool-lead">A week of hours, weighted by upvotes on the top posts this month. Times are in your timezone.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Subreddit</span>
          <input value={subreddit} onChange={(event) => setSubreddit(event.target.value)} placeholder="reactjs" required />
        </label>
        <button type="submit" disabled={busy || !subreddit.trim()}>{busy ? "Reading posts…" : "Show times"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? <Heatmap name={result.name} url={result.url} subscribers={result.subscribers} posts={result.posts} /> : null}
    </section>
  );
}

export function RelatedTool() {
  const [subreddit, setSubreddit] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RelatedResult | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runRelated(subreddit));
    } catch {
      setResult({ name: subreddit, subscribers: null, perDay: null, subs: [], url: "", error: "The lookup failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Subreddit</p>
      <h1>Related subreddits</h1>
      <p className="tool-lead">Communities named beside this one, or mentioned next to it in recent posts, with this week’s activity.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Subreddit</span>
          <input value={subreddit} onChange={(event) => setSubreddit(event.target.value)} placeholder="startups" required />
        </label>
        <button type="submit" disabled={busy || !subreddit.trim()}>{busy ? "Looking…" : "Find related"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-meta">
            <a href={result.url}>r/{result.name}</a>
            {result.subscribers !== null ? ` · ${formatCount(result.subscribers)} members` : ""}
            {result.perDay !== null ? ` · about ${formatCount(result.perDay)} contributions a day` : ""}
          </p>
          {result.subs.length === 0 ? <p className="reddit-empty">Nothing nearby came back.</p> : (
            <ul className="reddit-runs">
              {result.subs.map((sub) => (
                <li key={sub.name}>
                  <a href={sub.url}>
                    <strong>r/{sub.name}</strong>
                    <span>
                      {sub.subscribers !== null ? `${formatCount(sub.subscribers)} members` : "Members unavailable"}
                      {sub.perDay !== null ? ` · about ${formatCount(sub.perDay)} contributions a day` : ""}
                      {` · ${sub.why}`}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}

export function CommentsTool() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CommentSearch | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runCommentSearch(query));
    } catch {
      setResult({ query, comments: [], error: "The search failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Search</p>
      <h1>Comment search</h1>
      <p className="tool-lead">Reddit’s own search is weak on comments. This returns comments that mention the phrase, with the thread they sit in.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Phrase</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="habit tracker" required />
        </label>
        <button type="submit" disabled={busy || query.trim().length < 2}>{busy ? "Searching…" : "Search"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error && result.comments.length === 0 ? <p className="reddit-empty">No comment came back for that.</p> : null}
      {result && result.comments.length > 0 ? (
        <ul className="reddit-runs">
          {result.comments.map((comment) => (
            <li key={comment.id}>
              <a href={comment.url}>
                <strong>{comment.postTitle || "Comment"}</strong>
                <span>
                  r/{comment.subreddit}
                  {comment.author ? ` · u/${comment.author}` : ""}
                  {comment.votes !== null ? ` · ${formatCount(comment.votes)} votes` : ""}
                </span>
                <em>{comment.excerpt}</em>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Heatmap({ name, url, subscribers, posts }: { name: string; url: string; subscribers: number | null; posts: TimedPost[] }) {
  const grid = useMemo(() => buildGrid(posts), [posts]);
  return (
    <div className="tool-result">
      <p className="tool-verdict">{grid.summary}</p>
      <p className="tool-meta">
        <a href={url}>r/{name}</a>
        {subscribers !== null ? ` · ${formatCount(subscribers)} members` : ""}
        {` · ${posts.length} top post${posts.length === 1 ? "" : "s"} this month`}
      </p>
      <div className="tool-heat" role="img" aria-label={grid.summary}>
        <div className="tool-row">
          <span />
          {Array.from({ length: 24 }, (_, hour) => (
            <span key={hour} className="tool-hour">{hour % 6 === 0 ? hourLabel(hour) : ""}</span>
          ))}
        </div>
        {DAYS.map((day, dayIndex) => (
          <div key={day} className="tool-row">
            <span className="tool-day">{day}</span>
            {grid.weights[dayIndex].map((weight, hour) => (
              <i
                key={hour}
                title={`${day} ${hourLabel(hour)} · ${weight ? Math.round(weight) : 0}`}
                style={{ background: heatColor(weight, grid.max) }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function buildGrid(posts: TimedPost[]) {
  const weights = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  for (const post of posts) {
    const date = new Date(post.created * 1000);
    weights[date.getDay()][date.getHours()] += Math.max(post.score, 1);
  }
  let max = 0;
  let bestDay = 0;
  let bestHour = 0;
  let best = 0;
  for (let day = 0; day < 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      if (weights[day][hour] > max) max = weights[day][hour];
      const block = weights[day][hour] + (weights[day][hour + 1] ?? 0) + (weights[day][hour + 2] ?? 0);
      if (block > best) {
        best = block;
        bestDay = day;
        bestHour = hour;
      }
    }
  }
  const summary = best === 0
    ? "Not enough scored posts to pick an hour."
    : `The strongest window is ${DAYS[bestDay]}, ${hourLabel(bestHour)} to ${hourLabel(bestHour + 3)}, your time.`;
  return { weights, max, summary };
}

function heatColor(weight: number, max: number) {
  if (!weight || !max) return "#e7e0d4";
  const amount = 0.18 + 0.82 * (weight / max);
  return `rgba(28, 25, 23, ${amount.toFixed(3)})`;
}

function hourLabel(hour: number) {
  const wrapped = ((hour % 24) + 24) % 24;
  const suffix = wrapped >= 12 ? "pm" : "am";
  const value = wrapped % 12 || 12;
  return `${value}${suffix}`;
}

function formatCount(value: number | null) {
  if (value === null) return "";
  return new Intl.NumberFormat("en").format(Math.round(value));
}

function failedAccount(username: string): AccountCheck {
  return {
    username,
    status: "unknown",
    summary: "",
    karma: null,
    fromPosts: null,
    fromComments: null,
    posts: null,
    comments: null,
    url: "",
    error: "The check failed.",
  };
}

function emptyPost(name: string): PostCheck {
  return {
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
    url: "",
    error: "",
  };
}
