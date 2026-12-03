"use client";

import { FormEvent, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { ChevronLeft, ChevronRight, ChevronsUpDown, FileText, LayoutDashboard, Map as MapIcon, Plus, Search, Settings, type LucideIcon } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { draftReply, findPlaces, moreSubreddits, searchSubreddits, watchKeywords, type RedditComment, type RedditCommunity, type RedditPost, type RedditReport, type SubredditHit, type WatchHit } from "@/app/reddit/find";
import { siteOrigin } from "@/lib/pending-site";
import { QuestionBoard } from "@/components/reddit/board";
import { CommunityViews } from "@/components/reddit/communities";
import { NinjaMark } from "@/components/ninja-mark";

let flightDomain = "";
let flight: Promise<RedditReport> | null = null;

function loadPlaces(domain: string) {
  if (!flight || flightDomain !== domain) {
    flightDomain = domain;
    const request = findPlaces(domain).finally(() => {
      if (flight === request) {
        flight = null;
        flightDomain = "";
      }
    });
    flight = request;
  }
  return flight;
}

type Panel = "lookup" | "subs" | "settings" | "board" | "context";
type DraftState = { fit: boolean; text: string; note?: string };

const WORKSPACE_KEY = "reddit-ninja-workspace";

const NAV: { href: string; label: string; page: Panel; icon: LucideIcon }[] = [
  { href: "/reddit", label: "Dashboard", page: "lookup", icon: LayoutDashboard },
  { href: "/reddit/context", label: "Context", page: "context", icon: FileText },
  { href: "/reddit/search", label: "Search", page: "subs", icon: Search },
  { href: "/reddit/board", label: "Map", page: "board", icon: MapIcon },
  { href: "/reddit/settings", label: "Settings", page: "settings", icon: Settings },
];

export function RedditStudio({ page }: { page: Panel }) {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const authed = isAuthenticated ? ({} as const) : "skip";
  const me = useQuery(api.users.me, authed);
  const runs = useQuery(api.reddit.list, authed);
  const menuRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLDivElement>(null);
  const search = useSearchParams();
  const runParam = page === "lookup" ? search.get("run") : null;
  const domainParam = page === "lookup" ? search.get("domain") : null;
  const seenRun = useRef<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const sideSkip = useRef(true);
  const [workspace, setWorkspace] = useState<string | null>(null);
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<RedditReport | null>(null);
  const reportRef = useRef<RedditReport | null>(null);
  reportRef.current = report;
  const [activeId, setActiveId] = useState<Id<"redditRuns"> | null>(null);
  const saved = useQuery(api.reddit.get, isAuthenticated && activeId ? { runId: activeId } : "skip");
  const saveDraft = useMutation(api.reddit.saveDraft);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const [prompt, setPrompt] = useState("");
  const [subreddits, setSubreddits] = useState<SubredditHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [adding, setAdding] = useState(false);
  const [addNote, setAddNote] = useState("");
  const [places, setPlaces] = useState<RedditCommunity[]>([]);
  const [placeView, setPlaceView] = useState<"visual" | "table">("visual");
  const placeRun = useRef("");
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const workspaces = useMemo(() => runs ?? [], [runs]);

  const shown = report ?? (saved ? fromSaved(saved) : null);
  const communityThreads = useMemo(() => {
    if (!shown) return [];
    return [
      ...shown.posts.map((post) => ({
        id: `post:${post.id}`,
        subreddit: post.subreddit,
        title: post.title,
        url: post.url,
        excerpt: post.excerpt,
        score: post.score,
      })),
      ...shown.comments.map((comment) => ({
        id: `comment:${comment.id}`,
        subreddit: comment.subreddit,
        title: comment.postTitle || "Comment",
        url: comment.url,
        excerpt: comment.excerpt,
        score: comment.votes,
      })),
    ];
  }, [shown]);
  const initial = (me?.name || me?.email || "You").trim().charAt(0).toUpperCase() || "Y";

  useEffect(() => {
    if (window.localStorage.getItem("reddit-ninja-side") === "collapsed") setCollapsed(true);
  }, []);

  useEffect(() => {
    if (sideSkip.current) {
      sideSkip.current = false;
      return;
    }
    window.localStorage.setItem("reddit-ninja-side", collapsed ? "collapsed" : "open");
  }, [collapsed]);

  useEffect(() => {
    setDrafts({});
    setDraftErrors({});
  }, [activeId]);

  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has("convexAuthCode") || url.searchParams.has("convexAuthError")) return;
    const timer = window.setTimeout(() => {
      const now = new URL(window.location.href);
      if (now.searchParams.has("convexAuthCode") || now.searchParams.has("convexAuthError")) return;
      const next = `${now.pathname}${now.search}`;
      window.location.replace(`/login?next=${encodeURIComponent(next)}`);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    if (page !== "lookup" || !shown?.runId) return;
    window.sessionStorage.setItem("reddit-ninja-run", shown.runId);
  }, [page, shown?.runId]);

  const placeKey = shown
    ? `${shown.runId ?? ""}:${shown.communities.map((item) => item.name.toLowerCase()).join("\n")}`
    : "";
  const shownPlaces = useRef(shown);
  shownPlaces.current = shown;

  useEffect(() => {
    if (page !== "lookup") return;
    const source = shownPlaces.current;
    if (!source) return;
    const runId = source.runId ?? "";
    if (placeRun.current !== runId) {
      placeRun.current = runId;
      setPlaces(source.communities);
      return;
    }
    setPlaces((current) => mergePlaces(current.length ? current : source.communities, source.communities));
  }, [page, placeKey]);

  useEffect(() => {
    if (!runs || domainParam || runParam) return;
    const stored = window.localStorage.getItem(WORKSPACE_KEY);
    const chosen = stored ? workspaces.find((item) => item.domain === stored) : undefined;
    if (stored && !chosen) {
      setWorkspace(stored);
      return;
    }
    const next = chosen ?? workspaces[0];
    if (!next) return;
    setWorkspace(next.domain);
    if (stored !== next.domain) window.localStorage.setItem(WORKSPACE_KEY, next.domain);
    const fresh = reportRef.current;
    if (fresh?.domain === next.domain && fresh.runId) {
      setActiveId(fresh.runId as Id<"redditRuns">);
      return;
    }
    setActiveId((current) => {
      const owns = runs.some((run) => run.id === current && run.domain === next.domain);
      return owns && current ? current : next.id;
    });
  }, [runs, workspaces, domainParam, runParam]);

  useEffect(() => {
    if (page !== "lookup") return;
    if (runParam) {
      seenRun.current = runParam;
      setReport(null);
      setActiveId(runParam as Id<"redditRuns">);
      return;
    }
    if (seenRun.current) {
      seenRun.current = null;
      setReport(null);
      setActiveId(null);
    }
    if (!domainParam) return;
    let domain = "";
    try {
      domain = siteOrigin(domainParam).domain;
    } catch {
      window.history.replaceState(null, "", "/reddit");
      return;
    }
    setWebsite(domain);
    setBusy(true);
    setError("");
    setDrafts({});
    setDraftErrors({});
    setActiveId(null);
    let cancelled = false;
    void loadPlaces(domain)
      .then((next) => {
        if (cancelled) return;
        setReport(next);
        setWorkspace(next.domain);
        window.localStorage.setItem(WORKSPACE_KEY, next.domain);
        if (next.runId) setActiveId(next.runId as Id<"redditRuns">);
        window.history.replaceState(null, "", "/reddit");
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setReport(null);
        setError(caught instanceof Error ? caught.message : "The Reddit lookup failed.");
        window.history.replaceState(null, "", "/reddit");
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, runParam, domainParam]);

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

  useEffect(() => {
    if (!runParam || !saved || saved._id !== runParam) return;
    setWorkspace(saved.domain);
    window.localStorage.setItem(WORKSPACE_KEY, saved.domain);
  }, [runParam, saved]);

  useEffect(() => {
    if (!switchOpen) return;
    function close(event: PointerEvent) {
      if (!workRef.current?.contains(event.target as Node)) setSwitchOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSwitchOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [switchOpen]);

  async function leave() {
    try {
      await signOut();
    } finally {
      window.location.assign("/");
    }
  }

  async function writeDraft(source: RedditReport, target: DraftTarget) {
    const key = draftKey(target.kind, target.id);
    setDraftingId(key);
    setDraftErrors((current) => ({ ...current, [key]: "" }));
    try {
      const next = await draftReply({
        name: source.name,
        domain: source.domain,
        summary: source.summary,
        features: source.features,
        users: source.users,
        subreddit: target.subreddit,
        kind: target.kind,
        title: target.title,
        postText: target.postText,
        commentText: target.commentText,
      });
      setDrafts((current) => ({ ...current, [key]: next }));
      if (next.fit && source.runId) {
        try {
          await saveDraft({ runId: source.runId as Id<"redditRuns">, kind: target.kind, id: target.id, text: next.text });
        } catch {
          setDraftErrors((current) => ({ ...current, [key]: "The draft is here, but it could not be saved." }));
        }
      }
    } catch (caught) {
      setDraftErrors((current) => ({
        ...current,
        [key]: caught instanceof Error ? caught.message : "The draft could not be written.",
      }));
    } finally {
      setDraftingId(null);
    }
  }

  function openWorkspace(domain: string) {
    const chosen = workspaces.find((item) => item.domain === domain);
    window.localStorage.setItem(WORKSPACE_KEY, domain);
    setWorkspace(domain);
    setReport(null);
    setError("");
    setSwitchOpen(false);
    setCreating(false);
    if (chosen) setActiveId(chosen.id);
    if (runParam || domainParam) router.replace("/reddit");
  }

  async function createWorkspace(raw: string) {
    const value = raw.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    setDrafts({});
    setDraftErrors({});
    setSwitchOpen(false);
    setCreating(false);
    try {
      const next = await findPlaces(value);
      setReport(next);
      setWebsite("");
      setWorkspace(next.domain);
      window.localStorage.setItem(WORKSPACE_KEY, next.domain);
      if (next.runId) setActiveId(next.runId as Id<"redditRuns">);
      if (page !== "lookup" || runParam || domainParam) router.push("/reddit");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The Reddit lookup failed.");
    } finally {
      setBusy(false);
    }
  }

  async function addPlaces() {
    if (!shown?.runId || adding) return;
    setAdding(true);
    setAddNote("");
    try {
      const next = await moreSubreddits(shown.runId);
      if (next.communities.length) setPlaces((current) => mergePlaces(current, next.communities));
      setAddNote(next.error || (next.added ? "" : "No further subreddit came back."));
    } catch (caught) {
      setAddNote(plainError(caught, "More subreddits could not be found."));
    } finally {
      setAdding(false);
    }
  }

  async function submitSubs(event: FormEvent) {
    event.preventDefault();
    setSearching(true);
    setSearchError("");
    try {
      const next = await searchSubreddits(prompt);
      setSubreddits(next.subreddits);
      setSearchError(next.error);
    } catch (caught) {
      setSubreddits([]);
      setSearchError(plainError(caught, "The subreddit search failed."));
    } finally {
      setSearching(false);
    }
  }

  const workLabel = workspace || "New workspace";
  const workMark = (workspace || "+").trim().charAt(0).toUpperCase() || "+";

  return (
    <div className="reddit" data-collapsed={collapsed ? "true" : "false"}>
      <aside className="reddit-side">
        <div>
          <Link href="/reddit" className="reddit-logo">
            <NinjaMark />
            <span>Reddit Ninja</span>
          </Link>
          <div className="reddit-work" ref={workRef}>
            <button
              type="button"
              className="reddit-work-button"
              aria-expanded={switchOpen}
              aria-haspopup="menu"
              title={workLabel}
              onClick={() => {
                setSwitchOpen((open) => !open);
                setCreating(false);
              }}
            >
              <span className="reddit-work-mark">{workMark}</span>
              <span className="reddit-work-copy">
                <strong>{workLabel}</strong>
                <small>Workspace</small>
              </span>
              <ChevronsUpDown className="reddit-work-chevron" size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            {switchOpen ? (
              <div className="reddit-work-menu" role="menu">
                {workspaces.map((item) => (
                  <button
                    key={item.domain}
                    type="button"
                    className="reddit-work-item"
                    role="menuitem"
                    aria-current={item.domain === workspace ? "true" : undefined}
                    onClick={() => openWorkspace(item.domain)}
                  >
                    <span className="reddit-work-mark">{item.domain.charAt(0).toUpperCase()}</span>
                    <span>{item.domain}</span>
                  </button>
                ))}
                {creating ? (
                  <form
                    className="reddit-work-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void createWorkspace(website);
                    }}
                  >
                    <input
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                      placeholder="boat.dev"
                      inputMode="url"
                      autoComplete="url"
                      autoFocus
                      required
                    />
                    <button type="submit" disabled={busy || !website.trim()}>
                      {busy ? "Reading…" : "Create"}
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="reddit-work-new"
                    role="menuitem"
                    onClick={() => {
                      setWebsite("");
                      setCreating(true);
                    }}
                  >
                    <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                    New workspace
                  </button>
                )}
              </div>
            ) : null}
          </div>
          <nav className="reddit-nav" aria-label="Dashboard">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={page === item.page ? "page" : undefined}
                  title={item.label}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon className="reddit-glyph" size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <button
          type="button"
          className="reddit-split"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? (
            <ChevronRight className="reddit-glyph" size={14} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronLeft className="reddit-glyph" size={14} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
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
              <button type="button" role="menuitem" onClick={() => void leave()}>
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </aside>
      <div className="reddit-main">

      {page === "lookup" && !shown ? (
        <section className="reddit-panel reddit-dash">
          <h1>Dashboard</h1>
          {busy || !runs || (workspace && activeId && saved === undefined) ? (
            <p className="reddit-lead">{busy ? "Reading Reddit…" : workspace ? `Loading ${workspace}…` : "Loading…"}</p>
          ) : workspaces.length === 0 ? (
            <>
              <p className="reddit-lead">Add a website. It becomes a workspace, and the communities and posts for that site show up here.</p>
              <form
                className="reddit-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  void createWorkspace(website);
                }}
              >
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
                  Create workspace
                </button>
              </form>
            </>
          ) : (
            <p className="reddit-lead">{workspace ? `Loading ${workspace}…` : "Choose a workspace."}</p>
          )}
        </section>
      ) : null}

      {page === "lookup" && error ? <p className="reddit-error">{error}</p> : null}
      {report && page === "lookup" && !report.runId ? <p className="reddit-error">This run could not be saved.</p> : null}

      {page === "subs" ? (
        <section className="reddit-panel">
          <h1>Search</h1>
          <form className="reddit-search" onSubmit={(event) => void submitSubs(event)}>
            <label className="reddit-field">
              <span>Prompt</span>
              <input
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="people asking for a simpler way to track habits"
                required
              />
            </label>
            <button type="submit" disabled={searching || !prompt.trim()}>
              {searching ? "Searching…" : "Search"}
            </button>
          </form>
          {searchError ? <p className="reddit-error">{searchError}</p> : null}
          {subreddits && subreddits.length === 0 && !searching && !searchError ? <p className="reddit-empty">No subreddit came back for that.</p> : null}
          {subreddits && subreddits.length > 0 ? (
            <ul className="reddit-runs">
              {subreddits.map((item) => (
                <li key={item.name}>
                  <a href={item.url}>
                    <strong>r/{item.name}</strong>
                    <span>
                      {item.mentions} post{item.mentions === 1 ? "" : "s"} · {item.title}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {page === "board" ? <QuestionBoard /> : null}

      {page === "context" ? <ContextPanel domain={workspace} /> : null}

      {page === "settings" ? (
        <SettingsPanel name={me?.name || ""} email={me?.email || ""} onSignOut={() => void leave()} />
      ) : null}

      {page === "lookup" && shown ? (
        <section className="reddit-report">
          <div className="reddit-head">
            <p className="reddit-kicker">{shown.domain}</p>
            <h1>{shown.name}</h1>
          </div>

          <div className="reddit-block">
            <div className="reddit-places-head">
              <h2>Communities</h2>
              <div className="reddit-switch" role="group" aria-label="Community view">
                <button type="button" aria-pressed={placeView === "visual"} onClick={() => setPlaceView("visual")}>
                  Visual
                </button>
                <button type="button" aria-pressed={placeView === "table"} onClick={() => setPlaceView("table")}>
                  Table
                </button>
              </div>
            </div>
            <button
              type="button"
              className="reddit-quiet"
              disabled={adding || !shown.runId || places.length >= 400}
              aria-busy={adding}
              onClick={() => void addPlaces()}
            >
              {adding ? (
                <span className="reddit-dots" aria-hidden="true"><i /><i /><i /></span>
              ) : null}
              {adding ? "Searching" : "More subreddits"}
            </button>
            {addNote ? <p className="reddit-error">{addNote}</p> : null}
            {places.length > 0 ? (
              <CommunityViews communities={places} view={placeView} threads={communityThreads} />
            ) : (
              <p className="reddit-empty">No community came back for {shown.domain}.</p>
            )}
          </div>

          <div className="reddit-block">
            <h2>Posts</h2>
          <ThreadBoard
            report={shown}
            drafts={drafts}
            draftingId={draftingId}
            draftErrors={draftErrors}
            onDraft={(target) => void writeDraft(shown, target)}
          />
          </div>
        </section>
      ) : null}
      </div>
    </div>
  );
}

function ThreadBoard({
  report,
  drafts,
  draftingId,
  draftErrors,
  onDraft,
}: {
  report: RedditReport;
  drafts: Record<string, DraftState>;
  draftingId: string | null;
  draftErrors: Record<string, string>;
  onDraft: (target: DraftTarget) => void;
}) {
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
                  <ThreadCard
                    key={draftKey("post", card.post.id)}
                    kind="post"
                    href={card.post.url}
                    draft={drafts[draftKey("post", card.post.id)] ?? savedDraft(card.post.draft)}
                    drafting={draftingId === draftKey("post", card.post.id)}
                    error={draftErrors[draftKey("post", card.post.id)] ?? ""}
                    onDraft={() => onDraft({
                      id: card.post.id,
                      kind: "post",
                      subreddit: card.post.subreddit,
                      title: card.post.title,
                      postText: card.post.excerpt,
                      commentText: "",
                    })}
                    meta={[
                      card.post.author,
                      card.post.score == null ? "" : `${card.post.score.toLocaleString()} points`,
                      card.post.comments == null ? "" : `${card.post.comments.toLocaleString()} comments`,
                      card.post.query,
                    ].filter(Boolean).join(" · ")}
                  >
                    <em>Post</em>
                    <strong>{card.post.title}</strong>
                    {card.post.excerpt ? <p>{card.post.excerpt}</p> : null}
                  </ThreadCard>
                ) : (
                  <ThreadCard
                    key={draftKey("comment", card.comment.id)}
                    kind="comment"
                    href={card.comment.url}
                    draft={drafts[draftKey("comment", card.comment.id)] ?? savedDraft(card.comment.draft)}
                    drafting={draftingId === draftKey("comment", card.comment.id)}
                    error={draftErrors[draftKey("comment", card.comment.id)] ?? ""}
                    onDraft={() => onDraft({
                      id: card.comment.id,
                      kind: "comment",
                      subreddit: card.comment.subreddit,
                      title: card.comment.postTitle,
                      postText: card.comment.postExcerpt ?? "",
                      commentText: card.comment.excerpt,
                    })}
                    meta={[
                      card.comment.postTitle,
                      card.comment.author,
                      card.comment.votes == null ? "" : `${card.comment.votes.toLocaleString()} points`,
                      card.comment.query,
                    ].filter(Boolean).join(" · ")}
                  >
                    <em>Comment</em>
                    <strong>{card.comment.excerpt}</strong>
                  </ThreadCard>
                ),
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

type DraftTarget = {
  id: string;
  kind: "post" | "comment";
  subreddit: string;
  title: string;
  postText: string;
  commentText: string;
};

function draftKey(kind: "post" | "comment", id: string) {
  return `${kind}:${id}`;
}

function savedDraft(text?: string) {
  return text ? { fit: true, text } : undefined;
}

function ThreadCard({
  kind,
  href,
  meta,
  draft,
  drafting,
  error,
  onDraft,
  children,
}: {
  kind: "post" | "comment";
  href: string;
  meta: string;
  draft?: DraftState;
  drafting: boolean;
  error: string;
  onDraft: () => void;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="reddit-card" data-kind={kind}>
      <a href={href}>{children}</a>
      {meta ? <footer>{meta}</footer> : null}
      {draft ? (
        <div className="reddit-draft">
          {draft.note ? <p className="reddit-note">{draft.note}</p> : null}
          <p>{draft.text}</p>
          {draft.fit ? (
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(draft.text).then(() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1500);
                });
              }}
            >
              {copied ? "Copied" : "Copy reply"}
            </button>
          ) : null}
        </div>
      ) : (
        <button type="button" className="reddit-draft-button" disabled={drafting} onClick={onDraft}>
          {drafting ? "Writing…" : "Draft reply"}
        </button>
      )}
      {error ? <p className="reddit-draft-error">{error}</p> : null}
    </article>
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

function ContextPanel({ domain }: { domain: string | null }) {
  const { isAuthenticated } = useConvexAuth();
  const context = useQuery(api.reddit.contextFor, isAuthenticated && domain ? { domain } : "skip");
  const saveContext = useMutation(api.reddit.saveContext);
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [featureText, setFeatureText] = useState("");
  const [rules, setRules] = useState("");
  const [keyword, setKeyword] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [stamp, setStamp] = useState("");
  const [notice, setNotice] = useState("");
  const [hits, setHits] = useState<WatchHit[] | null>(null);
  const [watching, setWatching] = useState(false);
  const [watchError, setWatchError] = useState("");

  useEffect(() => {
    if (!context || !domain) return;
    const next = `${domain}:${context.name}:${context.summary}:${context.features.join("|")}:${context.rules}:${context.keywords.join("|")}`;
    if (next === stamp) return;
    setName(context.name);
    setSummary(context.summary);
    setFeatureText(context.features.join("\n"));
    setRules(context.rules);
    setKeywords(context.keywords);
    setStamp(next);
  }, [context, domain, stamp]);

  async function persist(next?: { keywords?: string[]; rules?: string }) {
    if (!domain) return;
    setNotice("");
    try {
      await saveContext({
        domain,
        name: name || context?.name || domain,
        summary,
        features: featureText.split("\n"),
        rules: next?.rules ?? rules,
        keywords: next?.keywords ?? keywords,
      });
      setNotice("Saved");
    } catch (caught) {
      setNotice(plainError(caught, "Could not save."));
    }
  }

  async function checkKeywords() {
    if (!domain) return;
    setWatching(true);
    setWatchError("");
    try {
      const next = await watchKeywords(domain);
      setHits(next.hits);
      setWatchError(next.error);
    } catch (caught) {
      setHits([]);
      setWatchError(plainError(caught, "The keyword check failed."));
    } finally {
      setWatching(false);
    }
  }

  if (!domain) {
    return (
      <section className="reddit-panel">
        <h1>Context</h1>
        <p className="reddit-lead">Create a workspace first. Product information, reply rules, and keywords belong to that website.</p>
      </section>
    );
  }

  return (
    <section className="reddit-panel">
      <h1>Context</h1>
      <p className="reddit-kicker">{domain}</p>
      {context === undefined ? (
        <p className="reddit-lead">Loading…</p>
      ) : context === null ? (
        <p className="reddit-empty">This website has no product notes yet.</p>
      ) : (
        <dl className="reddit-settings">
          <div>
            <dt>Product</dt>
            <dd>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Product name" />
              <textarea value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What the product does" />
              <textarea value={featureText} onChange={(event) => setFeatureText(event.target.value)} placeholder="One feature per line" />
            </dd>
          </div>
          <div>
            <dt>Reply rules</dt>
            <dd>
              <textarea value={rules} onChange={(event) => setRules(event.target.value)} placeholder="Tone, words to avoid, anything a draft for this website should follow" />
            </dd>
          </div>
          <div>
            <dt>Keywords</dt>
            <dd>
              <form
                className="reddit-keywords"
                onSubmit={(event) => {
                  event.preventDefault();
                  const next = keyword.trim().replace(/\s+/g, " ");
                  if (!next || keywords.includes(next) || keywords.length >= 8) return;
                  const list = [...keywords, next];
                  setKeywords(list);
                  setKeyword("");
                  void persist({ keywords: list });
                }}
              >
                <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="A brand, a competitor, a phrase" />
                <button type="submit" className="reddit-quiet" disabled={!keyword.trim() || keywords.length >= 8}>Add</button>
              </form>
              {keywords.length > 0 ? (
                <ul className="reddit-words">
                  {keywords.map((item) => (
                    <li key={item}>
                      {item}
                      <button
                        type="button"
                        onClick={() => {
                          const list = keywords.filter((word) => word !== item);
                          setKeywords(list);
                          void persist({ keywords: list });
                        }}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="reddit-empty">None yet. These are checked for this website only.</p>}
            </dd>
          </div>
        </dl>
      )}
      {context ? (
        <button type="button" className="reddit-quiet" onClick={() => void persist()}>Save</button>
      ) : null}
      {notice ? <p className="reddit-lead">{notice}</p> : null}
      {context && keywords.length > 0 ? (
        <button type="button" className="reddit-quiet" disabled={watching} onClick={() => void checkKeywords()}>
          {watching ? "Checking…" : "Check keywords"}
        </button>
      ) : null}
      {watchError ? <p className="reddit-error">{watchError}</p> : null}
      {hits && hits.length === 0 && keywords.length > 0 && !watching && !watchError ? <p className="reddit-empty">Nothing new turned up for those keywords.</p> : null}
      {hits && hits.length > 0 ? (
        <ul className="reddit-runs">
          {hits.map((hit, index) => (
            <li key={`${hit.keyword}-${hit.url}-${index}`}>
              <a href={hit.url}>
                <strong>{hit.title}</strong>
                <span>
                  {hit.keyword} · r/{hit.subreddit}
                  {hit.score == null ? "" : ` · ${hit.score.toLocaleString()} points`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function SettingsPanel({
  name,
  email,
  onSignOut,
}: {
  name: string;
  email: string;
  onSignOut: () => void;
}) {
  const { isAuthenticated } = useConvexAuth();
  const settings = useQuery(api.reddit.settings, isAuthenticated ? {} : "skip");

  return (
    <section className="reddit-panel">
      <h1>Settings</h1>
      <dl className="reddit-settings">
        <div>
          <dt>Name</dt>
          <dd>{name || "—"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{email || "—"}</dd>
        </div>
        <div>
          <dt>Spent</dt>
          <dd>
            {settings ? money(settings.spentMicro) : "—"}
            <span className="reddit-spent">From the tasks run on this account.</span>
          </dd>
        </div>
      </dl>
      <button type="button" className="reddit-signout" onClick={onSignOut}>
        Sign out
      </button>
    </section>
  );
}

function money(micro: number) {
  const dollars = micro / 1_000_000;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: dollars >= 1 ? 2 : 4,
  }).format(dollars);
}

function plainError(caught: unknown, fallback: string) {
  if (caught && typeof caught === "object" && "data" in caught && typeof caught.data === "string" && caught.data.trim()) {
    return caught.data;
  }
  if (!(caught instanceof Error)) return fallback;
  if (caught.message.startsWith("Minified React error") || caught.message.includes("[CONVEX")) return fallback;
  return caught.message;
}

function mergePlaces(current: RedditCommunity[], incoming: RedditCommunity[]) {
  const seen = new Set(current.map((item) => item.name.toLowerCase()));
  const extra: RedditCommunity[] = [];
  for (const item of incoming) {
    const key = item.name.toLowerCase();
    if (!item.name || seen.has(key)) continue;
    seen.add(key);
    extra.push(item);
  }
  return extra.length ? [...current, ...extra] : current;
}

function fromSaved(run: Doc<"redditRuns">): RedditReport {
  return {
    domain: run.domain,
    name: run.name,
    summary: run.summary,
    users: run.users,
    queries: run.queries,
    features: run.features ?? [],
    communities: run.communities,
    posts: run.posts.map((post) => ({ ...post, excerpt: post.excerpt ?? "", draft: post.draft })),
    comments: run.comments.map((comment) => ({
      ...comment,
      postExcerpt: comment.postExcerpt,
      draft: comment.draft,
    })),
    runId: run._id,
  };
}

