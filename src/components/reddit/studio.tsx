"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { findPlaces, type RedditReport } from "@/app/reddit/find";

export function RedditStudio() {
  const { signOut } = useAuthActions();
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<RedditReport | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setReport(await findPlaces(website));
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

      {report ? (
        <section className="reddit-report">
          <div className="reddit-head">
            <p className="reddit-kicker">{report.domain}</p>
            <h1>{report.name}</h1>
            {report.summary ? <p className="reddit-summary">{report.summary}</p> : null}
          </div>

          {report.users.length > 0 ? (
            <div>
              <h2>Who it is for</h2>
              <ul className="reddit-users">
                {report.users.map((user) => (
                  <li key={user}>{user}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <h2>Communities</h2>
            {report.communities.length === 0 ? (
              <p className="reddit-empty">No community came back with a thread that fits this product.</p>
            ) : (
              <ul className="reddit-list">
                {report.communities.map((community) => (
                  <li key={community.name}>
                    <a href={`https://www.reddit.com/r/${community.name}`}>r/{community.name}</a>
                    <p>{community.why}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2>Posts</h2>
            {report.posts.length === 0 ? (
              <p className="reddit-empty">No post came back where this product fits the question being asked.</p>
            ) : (
              <ul className="reddit-list">
                {report.posts.map((post) => (
                  <li key={post.id}>
                    <a href={post.url}>{post.title}</a>
                    <span>
                      r/{post.subreddit}
                      {post.author ? ` · ${post.author}` : ""}
                      {post.score == null ? "" : ` · ${post.score.toLocaleString()} points`}
                      {post.comments == null ? "" : ` · ${post.comments.toLocaleString()} comments`}
                    </span>
                    <p>{post.why}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2>Comments</h2>
            {report.comments.length === 0 ? (
              <p className="reddit-empty">No comment came back where this product fits what the person wrote.</p>
            ) : (
              <ul className="reddit-list">
                {report.comments.map((comment) => (
                  <li key={comment.id}>
                    <a href={comment.url}>{comment.postTitle || "Comment"}</a>
                    <span>
                      r/{comment.subreddit}
                      {comment.author ? ` · ${comment.author}` : ""}
                      {comment.votes == null ? "" : ` · ${comment.votes.toLocaleString()} points`}
                    </span>
                    <blockquote>{comment.excerpt}</blockquote>
                    <p>{comment.why}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : (
        <p className="reddit-lead">Enter a domain. You get the people it is for, the subreddits they use, and the posts and comments where the product fits the question already being asked.</p>
      )}
    </div>
  );
}
