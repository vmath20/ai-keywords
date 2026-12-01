"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { findPlaces, type RedditComment, type RedditPost, type RedditReport } from "@/app/reddit/find";

type Panel = "lookup" | "history" | "settings";

export function RedditStudio() {
  const { signOut } = useAuthActions();
  const me = useQuery(api.users.me, {});
  const runs = useQuery(api.reddit.list, {});
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>("lookup");
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<RedditReport | null>(null);
  const [activeId, setActiveId] = useState<Id<"redditRuns"> | null>(null);
  const saved = useQuery(api.reddit.get, activeId ? { runId: activeId } : "skip");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const shown = report ?? (saved ? fromSaved(saved) : null);
  const initial = (me?.name || me?.email || "You").trim().charAt(0).toUpperCase() || "Y";

  useEffect(() => {
    if (!menuOpen) return;
    function close(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function openPanel(next: Panel) {
    setMenuOpen(false);
    setPanel(next);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPanel("lookup");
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
        <div className="reddit-account" ref={menuRef}>
          <button
            type="button"
            className="reddit-avatar"
            aria-label="Account"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {me?.image ? <img src={me.image} alt="" /> : <span>{initial}</span>}
          </button>
          {menuOpen ? (
            <div className="reddit-menu" role="menu">
              <p>
                {me?.name || "Account"}
                {me?.email ? <span>{me.email}</span> : null}
              </p>
              <button type="button" role="menuitem" onClick={() => openPanel("history")}>
                History
              </button>
              <button type="button" role="menuitem" onClick={() => openPanel("settings")}>
                Settings
              </button>
              <button type="button" role="menuitem" onClick={() => void signOut()}>
                Sign out
              </button>
            </div>
          ) : null}
        </div>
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
      {report && panel === "lookup" && !report.runId ? <p className="reddit-error">This run could not be saved.</p> : null}

      {panel === "history" ? (
        <section className="reddit-panel">
          <h1>History</h1>
          {!runs || runs.length === 0 ? (
            <p className="reddit-empty">No saved runs yet.</p>
          ) : (
            <ul className="reddit-runs">
              {runs.map((run) => (
                <li key={run.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setReport(null);
                      setActiveId(run.id);
                      setPanel("lookup");
                    }}
                  >
                    <strong>{run.domain}</strong>
                    <span>
                      {when(run.createdAt)} · {run.posts} posts · {run.comments} comments · {run.communities} communities
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {panel === "settings" ? (
        <section className="reddit-panel">
          <h1>Settings</h1>
          <dl className="reddit-settings">
            <div>
              <dt>Name</dt>
              <dd>{me?.name || "—"}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{me?.email || "—"}</dd>
            </div>
          </dl>
          <button type="button" className="reddit-signout" onClick={() => void signOut()}>
            Sign out
          </button>
        </section>
      ) : null}

      {panel === "lookup" && shown ? (
        <section className="reddit-report">
          <div className="reddit-head">
            <p className="reddit-kicker">{shown.domain}</p>
            <h1>{shown.name}</h1>
            {shown.summary ? <p className="reddit-summary">{shown.summary}</p> : null}
          </div>

          {shown.users.length > 0 ? (
            <ul className="reddit-users">
              {shown.users.map((user) => (
                <li key={user}>{user}</li>
              ))}
            </ul>
          ) : null}

          <ThreadBoard report={shown} />
        </section>
      ) : panel === "lookup" ? (
        <p className="reddit-lead">Enter a domain. Each community becomes a board of the posts and comments where the product fits.</p>
      ) : null}
    </div>
  );
}

function ThreadBoard({ report }: { report: RedditReport }) {
  const groups = useMemo(() => groupThreads(report), [report]);
  if (groups.length === 0) {
    return <p className="reddit-empty">No post or comment came back with the search words in it.</p>;
  }
  return (
    <div className="reddit-board">
      {groups.map((group) => {
        const cards = weave(group.posts, group.comments);
        return (
          <section key={group.name} className="reddit-poster">
            <header>
              <a href={`https://www.reddit.com/r/${group.name}`}>r/{group.name}</a>
              <strong>{String(cards.length).padStart(2, "0")}</strong>
            </header>
            <div className="reddit-cards">
              {cards.map((card) =>
                card.kind === "post" ? (
                  <a key={card.post.id} className="reddit-card" data-kind="post" href={card.post.url}>
                    <em>Post</em>
                    <strong>{card.post.title}</strong>
                    {card.post.excerpt ? <p>{card.post.excerpt}</p> : null}
                    <footer>
                      {card.post.author ? `${card.post.author} · ` : ""}
                      {card.post.score == null ? "" : `${card.post.score.toLocaleString()} points`}
                      {card.post.comments == null ? "" : ` · ${card.post.comments.toLocaleString()} comments`}
                      {card.post.query ? ` · ${card.post.query}` : ""}
                    </footer>
                  </a>
                ) : (
                  <a key={card.comment.id} className="reddit-card" data-kind="comment" href={card.comment.url}>
                    <em>Comment</em>
                    <strong>{card.comment.excerpt}</strong>
                    <footer>
                      {card.comment.postTitle ? `${card.comment.postTitle} · ` : ""}
                      {card.comment.author ? `${card.comment.author} · ` : ""}
                      {card.comment.votes == null ? "" : `${card.comment.votes.toLocaleString()} points`}
                      {card.comment.query ? ` · ${card.comment.query}` : ""}
                    </footer>
                  </a>
                ),
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function weave(posts: RedditPost[], comments: RedditComment[]) {
  const cards: Array<{ kind: "post"; post: RedditPost } | { kind: "comment"; comment: RedditComment }> = [];
  const count = Math.max(posts.length, comments.length);
  for (let index = 0; index < count; index += 1) {
    const post = posts[index];
    const comment = comments[index];
    if (post) cards.push({ kind: "post", post });
    if (comment) cards.push({ kind: "comment", comment });
  }
  return cards;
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
