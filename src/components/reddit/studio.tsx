"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { findPlaces, type RedditComment, type RedditPost, type RedditReport } from "@/app/reddit/find";

export function RedditStudio() {
  const { signOut } = useAuthActions();
  const runs = useQuery(api.reddit.list, {});
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<RedditReport | null>(null);
  const [activeId, setActiveId] = useState<Id<"redditRuns"> | null>(null);
  const saved = useQuery(api.reddit.get, activeId ? { runId: activeId } : "skip");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const shown = report ?? (saved ? fromSaved(saved) : null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setActiveId(null);
    try {
      const next = await findPlaces(website);
      setReport(next);
      if (next.runId) setActiveId(next.runId as Id<"redditRuns">);
    } catch (caught) {
      setReport(null);
      setError(caught instanceof Error ? caught.message : "The Reddit lookup failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="reddit">
      <header className="reddit-bar">
        <Link href="/" className="reddit-mark">
          Reddit Ninja
        </Link>
        <button type="button" className="reddit-quiet" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>

      {runs && runs.length > 0 ? (
        <div className="reddit-history">
          <p className="reddit-kicker">Saved runs</p>
          <ul>
            {runs.map((run) => (
              <li key={run.id}>
                <button
                  type="button"
                  data-on={activeId === run.id ? "true" : "false"}
                  onClick={() => {
                    setReport(null);
                    setActiveId(run.id);
                  }}
                >
                  <strong>{run.domain}</strong>
                  <span>
                    {when(run.createdAt)} · {run.communities} communities · {run.posts} posts · {run.comments} comments
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <form className="reddit-search" onSubmit={submit}>
        <label className="reddit-field">
          <span>Website</span>
          <input
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="boat.dev"
            inputMode="url"
            autoComplete="url"
            required
          />
        </label>
        <button type="submit" disabled={busy || !website.trim()}>
          {busy ? "Reading Reddit…" : "Find threads"}
        </button>
      </form>

      {error ? <p className="reddit-error">{error}</p> : null}
      {report && !report.runId ? <p className="reddit-error">This run could not be saved.</p> : null}

      {shown ? (
        <section className="reddit-report">
          <div className="reddit-head">
            <p className="reddit-kicker">{shown.domain}</p>
            <h1>{shown.name}</h1>
            {shown.summary ? <p className="reddit-summary">{shown.summary}</p> : null}
          </div>

          {shown.users.length > 0 ? (
            <div>
              <h2>Who it is for</h2>
              <ul className="reddit-users">
                {shown.users.map((user) => (
                  <li key={user}>{user}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {shown.queries.length > 0 ? <p className="reddit-queries">Searches: {shown.queries.join(" · ")}</p> : null}

          <ThreadList report={shown} />
        </section>
      ) : (
        <p className="reddit-lead">Enter a domain. Threads are grouped by community, with the post or comment written out under the title.</p>
      )}
    </div>
  );
}

function ThreadList({ report }: { report: RedditReport }) {
  const groups = useMemo(() => groupThreads(report), [report]);
  const total = report.posts.length + report.comments.length;
  return (
    <div>
      <h2>Threads <span>{total}</span></h2>
      {groups.length === 0 ? (
        <p className="reddit-empty">No post or comment came back with the search words in it.</p>
      ) : (
        <div className="reddit-groups">
          {groups.map((group) => (
            <section key={group.name} className="reddit-community">
              <header>
                <a href={`https://www.reddit.com/r/${group.name}`}>r/{group.name}</a>
                <span>{group.posts.length + group.comments.length}</span>
              </header>
              <ul>
                {group.posts.map((post) => (
                  <li key={post.id}>
                    <a href={post.url}>{post.title}</a>
                    {post.excerpt ? <p>{post.excerpt}</p> : null}
                    <p className="reddit-meta">
                      Post
                      {post.author ? ` · ${post.author}` : ""}
                      {post.score == null ? "" : ` · ${post.score.toLocaleString()} points`}
                      {post.comments == null ? "" : ` · ${post.comments.toLocaleString()} comments`}
                      {post.query ? ` · ${post.query}` : ""}
                    </p>
                  </li>
                ))}
                {group.comments.map((comment) => (
                  <li key={comment.id}>
                    <a href={comment.url}>{comment.postTitle || "Comment"}</a>
                    <p>{comment.excerpt}</p>
                    <p className="reddit-meta">
                      Comment
                      {comment.author ? ` · ${comment.author}` : ""}
                      {comment.votes == null ? "" : ` · ${comment.votes.toLocaleString()} points`}
                      {comment.query ? ` · ${comment.query}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function groupThreads(report: RedditReport) {
  const groups = new Map<string, { name: string; posts: RedditPost[]; comments: RedditComment[] }>();
  const take = (name: string) => {
    const key = name.toLowerCase();
    const existing = groups.get(key);
    if (existing) return existing;
    const created = { name, posts: [] as RedditPost[], comments: [] as RedditComment[] };
    groups.set(key, created);
    return created;
  };
  for (const post of report.posts) take(post.subreddit).posts.push(post);
  for (const comment of report.comments) take(comment.subreddit).comments.push(comment);
  const order = new Map(report.communities.map((community, index) => [community.name.toLowerCase(), index]));
  return [...groups.values()].sort((a, b) => {
    const left = order.get(a.name.toLowerCase()) ?? 999;
    const right = order.get(b.name.toLowerCase()) ?? 999;
    if (left !== right) return left - right;
    return b.posts.length + b.comments.length - (a.posts.length + a.comments.length);
  });
}

function fromSaved(run: Doc<"redditRuns">): RedditReport {
  return {
    domain: run.domain,
    name: run.name,
    summary: run.summary,
    users: run.users,
    queries: run.queries,
    communities: run.communities,
    posts: run.posts.map((post) => ({ ...post, excerpt: post.excerpt ?? "" })),
    comments: run.comments,
    runId: run._id,
  };
}

function when(ms: number) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(ms);
}
