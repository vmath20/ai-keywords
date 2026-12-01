"use client";

import { FormEvent, useState, type ReactNode } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { findPlaces, type RedditComment, type RedditCommunity, type RedditPost, type RedditReport } from "@/app/reddit/find";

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

          <Results
            title="Communities"
            count={shown.communities.length}
            empty="No community came back with a thread that fits this product."
          >
            <table className="reddit-table">
              <thead>
                <tr>
                  <th>Community</th>
                  <th>Threads</th>
                  <th>Why it is here</th>
                </tr>
              </thead>
              <tbody>
                {shown.communities.map((community) => (
                  <tr key={community.name}>
                    <td><a href={`https://www.reddit.com/r/${community.name}`}>r/{community.name}</a></td>
                    <td>{community.mentions.toLocaleString()}</td>
                    <td>{community.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Results>

          <Results title="Posts" count={shown.posts.length} empty="No post came back where the search words appear.">
            <table className="reddit-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th>Community</th>
                  <th>Author</th>
                  <th>Points</th>
                  <th>Comments</th>
                  <th>Search</th>
                </tr>
              </thead>
              <tbody>
                {shown.posts.map((post) => (
                  <tr key={post.id}>
                    <td><a href={post.url}>{post.title}</a></td>
                    <td>r/{post.subreddit}</td>
                    <td>{post.author ?? "—"}</td>
                    <td>{post.score == null ? "—" : post.score.toLocaleString()}</td>
                    <td>{post.comments == null ? "—" : post.comments.toLocaleString()}</td>
                    <td>{post.query}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Results>

          <Results title="Comments" count={shown.comments.length} empty="No comment came back where the search words appear.">
            <table className="reddit-table">
              <thead>
                <tr>
                  <th>Comment</th>
                  <th>Post</th>
                  <th>Community</th>
                  <th>Author</th>
                  <th>Points</th>
                  <th>Search</th>
                </tr>
              </thead>
              <tbody>
                {shown.comments.map((comment) => (
                  <tr key={comment.id}>
                    <td><a href={comment.url}>{comment.excerpt}</a></td>
                    <td>{comment.postTitle || "—"}</td>
                    <td>r/{comment.subreddit}</td>
                    <td>{comment.author ?? "—"}</td>
                    <td>{comment.votes == null ? "—" : comment.votes.toLocaleString()}</td>
                    <td>{comment.query}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Results>
        </section>
      ) : (
        <p className="reddit-lead">Enter a domain. You get up to 100 communities, 100 posts, and 100 comments where the buyer’s own words show up, and the run is saved.</p>
      )}
    </div>
  );
}

function Results({ title, count, empty, children }: { title: string; count: number; empty: string; children: ReactNode }) {
  return (
    <div>
      <h2>{title} <span>{count}</span></h2>
      {count === 0 ? <p className="reddit-empty">{empty}</p> : <div className="reddit-table-wrap">{children}</div>}
    </div>
  );
}

function fromSaved(run: {
  domain: string;
  name: string;
  summary: string;
  users: string[];
  queries: string[];
  communities: RedditCommunity[];
  posts: RedditPost[];
  comments: RedditComment[];
  _id: Id<"redditRuns">;
}): RedditReport {
  return {
    domain: run.domain,
    name: run.name,
    summary: run.summary,
    users: run.users,
    queries: run.queries,
    communities: run.communities,
    posts: run.posts,
    comments: run.comments,
    runId: run._id,
  };
}

function when(ms: number) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(ms);
}
