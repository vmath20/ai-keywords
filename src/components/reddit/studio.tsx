"use client";

import { FormEvent, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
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

type Panel = "lookup" | "history" | "monitor" | "subs" | "places" | "settings" | "board";
type DraftState = { fit: boolean; text: string; note?: string };

const NAV: { href: string; label: string; page: Panel; icon: SideIcon }[] = [
  { href: "/reddit", label: "Dashboard", page: "lookup", icon: "dashboard" },
  { href: "/reddit/keywords", label: "Keywords", page: "monitor", icon: "keywords" },
  { href: "/reddit/subreddits", label: "Subreddits", page: "places", icon: "subreddits" },
  { href: "/reddit/search", label: "Search", page: "subs", icon: "search" },
  { href: "/reddit/board", label: "Map", page: "board", icon: "map" },
  { href: "/reddit/history", label: "History", page: "history", icon: "history" },
  { href: "/reddit/settings", label: "Settings", page: "settings", icon: "settings" },
];

type SideIcon = "dashboard" | "keywords" | "subreddits" | "search" | "map" | "history" | "settings";

function SideGlyph({ name }: { name: SideIcon }) {
  const paths: Record<SideIcon, string> = {
    dashboard: "M3.5 3.5h4v4h-4zm5 0h4v4h-4zm-5 5h4v4h-4zm5 0h4v4h-4z",
    keywords: "M5 4.5h6M5 8h6M5 11.5h3.5",
    subreddits: "M4.6 6.1a1.6 1.6 0 1 1 -0.01 0M8.3 9.4a1.8 1.8 0 1 1 -0.01 0M12 6.5a1.4 1.4 0 1 1 -0.01 0",
    search: "M7.2 4.2a3 3 0 1 0 0.01 0M9.4 9.4 12.2 12.2",
    map: "M3.5 5.2 6.2 4l3.6 1.6L13 4.2V11l-3.2 1.4L6.2 10.8 3.5 12zM6.2 4v6.8M9.8 5.6v6.8",
    history: "M8 4.2a3.8 3.8 0 1 0 3.6 2.6M8 5.6V8l1.8 1.2",
    settings: "M8 6.1a1.9 1.9 0 1 0 0.01 0M8 2.8v1.4M8 11.8v1.4M3.4 4.6l1.2.8M11.4 10.6l1.2.8M3.4 11.4l1.2-.8M11.4 5.4l1.2-.8",
  };
  return (
    <svg className="reddit-glyph" viewBox="0 0 16 16" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function RedditStudio({ page }: { page: Panel }) {
  const { signOut } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const authed = isAuthenticated ? ({} as const) : "skip";
  const me = useQuery(api.users.me, authed);
  const runs = useQuery(api.reddit.list, authed);
  const menuRef = useRef<HTMLDivElement>(null);
  const search = useSearchParams();
  const runParam = page === "lookup" ? search.get("run") : null;
  const domainParam = page === "lookup" ? search.get("domain") : null;
  const seenRun = useRef<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const sideSkip = useRef(true);
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<RedditReport | null>(null);
  const [activeId, setActiveId] = useState<Id<"redditRuns"> | null>(null);
  const saved = useQuery(api.reddit.get, isAuthenticated && activeId ? { runId: activeId } : "skip");
  const saveDraft = useMutation(api.reddit.saveDraft);
  const removeRun = useMutation(api.reddit.remove);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const settings = useQuery(api.reddit.settings, authed);
  const saveSettings = useMutation(api.reddit.saveSettings);
  const [keyword, setKeyword] = useState("");
  const [prompt, setPrompt] = useState("");
  const [subreddits, setSubreddits] = useState<SubredditHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [adding, setAdding] = useState(false);
  const [addNote, setAddNote] = useState("");
  const [places, setPlaces] = useState<RedditCommunity[]>([]);
  const [placeView, setPlaceView] = useState<"visual" | "table">("visual");
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [deleteError, setDeleteError] = useState("");
  const placeRun = useRef("");
  const [hits, setHits] = useState<WatchHit[] | null>(null);
  const [watching, setWatching] = useState(false);
  const [watchError, setWatchError] = useState("");
  const watched = useRef<string | null>(null);
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});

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
    if (page !== "places") return;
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
    if (page !== "places" || !runs) return;
    if (activeId && runs.some((run) => run.id === activeId)) return;
    const stored = window.sessionStorage.getItem("reddit-ninja-run");
    const id = runs.some((run) => run.id === stored) ? stored : runs[0]?.id;
    if (id) setActiveId(id as Id<"redditRuns">);
  }, [page, runs, activeId]);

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

  async function refreshWatch() {
    setWatching(true);
    setWatchError("");
    try {
      const next = await watchKeywords();
      setHits(next.hits);
      setWatchError(next.error);
    } catch (caught) {
      setHits([]);
      setWatchError(plainError(caught, "The keyword check failed."));
    } finally {
      setWatching(false);
    }
  }

  useEffect(() => {
    if (page !== "monitor" || settings === undefined) return;
    const key = settings.keywords.join("\n");
    if (!key) {
      watched.current = "";
      setHits([]);
      setWatchError("");
      return;
    }
    if (watched.current === key) return;
    watched.current = key;
    setHits(null);
    void refreshWatch();
  }, [page, settings]);

  async function addKeyword(event: FormEvent) {
    event.preventDefault();
    const next = keyword.trim().replace(/\s+/g, " ");
    if (!next || !settings || settings.keywords.includes(next) || settings.keywords.length >= 8) return;
    setKeyword("");
    setWatchError("");
    try {
      await saveSettings({ rules: settings.rules, keywords: [...settings.keywords, next] });
    } catch (caught) {
      setWatchError(plainError(caught, "That keyword could not be saved."));
    }
  }

  async function removeKeyword(word: string) {
    if (!settings) return;
    setWatchError("");
    try {
      await saveSettings({ rules: settings.rules, keywords: settings.keywords.filter((item) => item !== word) });
    } catch (caught) {
      setWatchError(plainError(caught, "That keyword could not be removed."));
    }
  }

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

  async function deleteRun(runId: Id<"redditRuns">) {
    setDeleteError("");
    setGone((current) => new Set(current).add(runId));
    if (window.sessionStorage.getItem("reddit-ninja-run") === runId) {
      window.sessionStorage.removeItem("reddit-ninja-run");
    }
    if (activeId === runId) setActiveId(null);
    try {
      await removeRun({ runId });
    } catch (caught) {
      setGone((current) => {
        const next = new Set(current);
        next.delete(runId);
        return next;
      });
      setDeleteError(plainError(caught, "That lookup could not be deleted."));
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

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setDrafts({});
    setDraftErrors({});
    setActiveId(null);
    seenRun.current = null;
    window.history.replaceState(null, "", "/reddit");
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

  const recent = (runs ?? []).filter((run) => !gone.has(run.id)).slice(0, 5);

  return (
    <div className="reddit" data-collapsed={collapsed ? "true" : "false"}>
      <aside className="reddit-side">
        <div>
          <Link href="/reddit" className="reddit-logo">
            <NinjaMark />
            <span>Reddit Ninja</span>
          </Link>
          <nav className="reddit-nav" aria-label="Dashboard">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={page === item.page ? "page" : undefined}
                title={item.label}
                onClick={() => setMenuOpen(false)}
              >
                <SideGlyph name={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
        <button
          type="button"
          className="reddit-split"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={collapsed ? "M6 3.5 10.5 8 6 12.5" : "M10 3.5 5.5 8 10 12.5"} />
          </svg>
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
          <p className="reddit-lead">Paste a domain, or open a lookup you already ran.</p>
        </section>
      ) : null}

      {page === "lookup" ? <form className="reddit-search" onSubmit={submit}>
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
      </form> : null}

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

      {page === "places" ? (
        <section className="reddit-panel">
          <div className="reddit-places-head">
            <h1>Subreddits</h1>
            {shown || places.length > 0 ? (
              <div className="reddit-switch" role="group" aria-label="Subreddit view">
                <button type="button" aria-pressed={placeView === "visual"} onClick={() => setPlaceView("visual")}>
                  Visual
                </button>
                <button type="button" aria-pressed={placeView === "table"} onClick={() => setPlaceView("table")}>
                  Table
                </button>
              </div>
            ) : null}
          </div>
          {shown || places.length > 0 ? (
            <>
              {shown ? <p className="reddit-kicker">{shown.domain}</p> : null}
              <button
                type="button"
                className="reddit-quiet"
                disabled={adding || !shown?.runId || places.length >= 400}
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
                <p className="reddit-empty">No subreddit came back for {shown?.domain}.</p>
              )}
            </>
          ) : runs && runs.length === 0 ? (
            <p className="reddit-empty">Look up a domain on Dashboard. The subreddits show up here.</p>
          ) : null}
        </section>
      ) : null}

      {page === "board" ? <QuestionBoard /> : null}

      {page === "history" ? (
        <section className="reddit-panel">
          <h1>History</h1>
          {deleteError ? <p className="reddit-error">{deleteError}</p> : null}
          {!(runs && runs.some((run) => !gone.has(run.id))) ? (
            <p className="reddit-empty">No saved runs yet.</p>
          ) : (
            <ul className="reddit-runs">
              {runs.filter((run) => !gone.has(run.id)).map((run) => (
                <li key={run.id}>
                  <Link href={`/reddit?run=${run.id}`}>
                    <strong>{run.domain}</strong>
                    <span>
                      {when(run.createdAt)} · {run.posts} posts · {run.comments} comments · {run.communities} communities
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="reddit-delete"
                    aria-label={`Delete ${run.domain}`}
                    onClick={() => void deleteRun(run.id)}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {page === "monitor" ? (
        <section className="reddit-panel">
          <h1>Keywords</h1>
          <form className="reddit-keywords reddit-watch" onSubmit={(event) => void addKeyword(event)}>
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="A brand, a competitor, a phrase"
            />
            <button type="submit" className="reddit-quiet" disabled={!keyword.trim() || (settings?.keywords.length ?? 0) >= 8}>
              Add
            </button>
          </form>
          {settings && settings.keywords.length > 0 ? (
            <ul className="reddit-words">
              {settings.keywords.map((item) => (
                <li key={item}>
                  {item}
                  <button type="button" onClick={() => void removeKeyword(item)}>Remove</button>
                </li>
              ))}
            </ul>
          ) : settings ? <p className="reddit-empty">Add a keyword. The latest posts for it show up here.</p> : null}
          {settings && settings.keywords.length > 0 ? (
            <button type="button" className="reddit-quiet" disabled={watching} onClick={() => void refreshWatch()}>
              {watching ? "Checking…" : "Check keywords"}
            </button>
          ) : null}
          {watchError ? <p className="reddit-error">{watchError}</p> : null}
          {hits && hits.length === 0 && settings && settings.keywords.length > 0 && !watching && !watchError ? <p className="reddit-empty">Nothing new turned up for those keywords.</p> : null}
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
      ) : null}

      {page === "settings" ? (
        <SettingsPanel name={me?.name || ""} email={me?.email || ""} runs={runs ?? []} onSignOut={() => void leave()} />
      ) : null}

      {page === "lookup" && shown ? (
        <section className="reddit-report">
          <div className="reddit-head">
            <p className="reddit-kicker">{shown.domain}</p>
            <h1>{shown.name}</h1>
            {shown.summary ? <p className="reddit-summary">{shown.summary}</p> : null}
            {shown.communities.length > 0 ? (
              <p className="reddit-places">
                <span>Post in</span>
                {shown.communities.map((community) => (
                  <a key={community.name} href={`https://www.reddit.com/r/${encodeURIComponent(community.name)}`}>
                    r/{community.name}
                  </a>
                ))}
              </p>
            ) : null}
          </div>

          {shown.users.length > 0 ? (
            <ul className="reddit-users">
              {shown.users.map((user) => (
                <li key={user}>{user}</li>
              ))}
            </ul>
          ) : null}

          <ThreadBoard
            report={shown}
            drafts={drafts}
            draftingId={draftingId}
            draftErrors={draftErrors}
            onDraft={(target) => void writeDraft(shown, target)}
          />
        </section>
      ) : page === "lookup" ? (
        <section className="reddit-dash-rest">
          <dl className="reddit-metrics">
            <div>
              <dt>Recent lookups</dt>
              <dd>{runs ? runs.filter((run) => !gone.has(run.id)).length : "—"}</dd>
            </div>
            <div>
              <dt>Keywords</dt>
              <dd>{settings ? settings.keywords.length : "—"}</dd>
            </div>
          </dl>
          {recent.length > 0 ? (
            <ul className="reddit-recent">
              {recent.map((run) => (
                <li key={run.id}>
                  <Link href={`/reddit?run=${run.id}`}>
                    <strong>{run.domain}</strong>
                    <span>
                      {when(run.createdAt)} · {run.communities} communities · {run.posts} posts
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : runs ? (
            <p className="reddit-empty">No lookup yet. The ones you run show up here.</p>
          ) : null}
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

function SettingsPanel({
  name,
  email,
  runs,
  onSignOut,
}: {
  name: string;
  email: string;
  runs: { domain: string }[];
  onSignOut: () => void;
}) {
  const { isAuthenticated } = useConvexAuth();
  const settings = useQuery(api.reddit.settings, isAuthenticated ? {} : "skip");
  const saveSettings = useMutation(api.reddit.saveSettings);
  const saveContext = useMutation(api.reddit.saveContext);
  const domains = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const run of runs) {
      if (seen.has(run.domain)) continue;
      seen.add(run.domain);
      list.push(run.domain);
    }
    return list;
  }, [runs]);
  const [domain, setDomain] = useState(domains[0] ?? "");
  const context = useQuery(api.reddit.contextFor, isAuthenticated && domain ? { domain } : "skip");
  const [summary, setSummary] = useState("");
  const [featureText, setFeatureText] = useState("");
  const [rules, setRules] = useState("");
  const [keyword, setKeyword] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [contextStamp, setContextStamp] = useState("");
  const [ruleStamp, setRuleStamp] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!domain && domains[0]) setDomain(domains[0]);
  }, [domain, domains]);

  useEffect(() => {
    if (!context || !domain) return;
    const next = `${domain}:${context.summary}:${context.features.join("|")}`;
    if (next === contextStamp) return;
    setSummary(context.summary);
    setFeatureText(context.features.join("\n"));
    setContextStamp(next);
  }, [context, contextStamp, domain]);

  useEffect(() => {
    if (!settings) return;
    const next = `${settings.rules}:${settings.keywords.join("|")}`;
    if (next === ruleStamp) return;
    setRules(settings.rules);
    setKeywords(settings.keywords);
    setRuleStamp(next);
  }, [ruleStamp, settings]);

  async function saveProduct() {
    if (!domain) return;
    setNotice("");
    try {
      await saveContext({
        domain,
        name: context?.name || domain,
        summary,
        features: featureText.split("\n"),
      });
      setNotice("Saved");
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not save.");
    }
  }

  async function saveVoice(nextKeywords = keywords, nextRules = rules) {
    setNotice("");
    try {
      await saveSettings({ rules: nextRules, keywords: nextKeywords });
      setNotice("Saved");
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not save.");
    }
  }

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
        <div>
          <dt>Product</dt>
          <dd>
            {domains.length === 0 ? <p className="reddit-empty">Look up a domain first. Its description will show up here.</p> : null}
            {domains.length > 1 ? (
              <select value={domain} onChange={(event) => setDomain(event.target.value)}>
                {domains.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            ) : domain ? <p>{domain}</p> : null}
            {domain ? (
              <>
                <textarea value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What the product does" />
                <textarea value={featureText} onChange={(event) => setFeatureText(event.target.value)} placeholder="One feature per line" />
                <button type="button" className="reddit-quiet" onClick={() => void saveProduct()}>Save product</button>
              </>
            ) : null}
          </dd>
        </div>
        <div>
          <dt>Reply rules</dt>
          <dd>
            <textarea value={rules} onChange={(event) => setRules(event.target.value)} placeholder="Tone, words to avoid, anything the draft should follow" />
            <button type="button" className="reddit-quiet" onClick={() => void saveVoice()}>Save rules</button>
          </dd>
        </div>
        <div>
          <dt>Keywords</dt>
          <dd>
            <form
              className="reddit-keywords"
              onSubmit={(event) => {
                event.preventDefault();
                const next = keyword.trim();
                if (!next || keywords.includes(next) || keywords.length >= 8) return;
                const list = [...keywords, next];
                setKeywords(list);
                setKeyword("");
                void saveVoice(list);
              }}
            >
              <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="A brand, a competitor, a phrase" />
              <button type="submit" className="reddit-quiet">Add</button>
            </form>
            {keywords.length > 0 ? (
              <ul>
                {keywords.map((item) => (
                  <li key={item}>
                    {item}
                    <button
                      type="button"
                      onClick={() => {
                        const list = keywords.filter((word) => word !== item);
                        setKeywords(list);
                        void saveVoice(list, rules);
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="reddit-empty">None yet. Monitor uses these.</p>}
          </dd>
        </div>
      </dl>
      {notice ? <p className="reddit-lead">{notice}</p> : null}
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

function when(ms: number) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(ms);
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 4.5h10" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6.2 4.4V3.2h3.6v1.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4.4 4.5l.5 8.2h6.2l.5-8.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6.6 7v3.4M9.4 7v3.4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
