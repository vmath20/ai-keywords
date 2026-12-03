"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent } from "react";
import type { RedditCommunity } from "@/app/reddit/find";
import { csvName, downloadCsv } from "@/lib/csv";

type SortKey = "name" | "mentions" | "why";

export type CommunityThread = {
  id: string;
  subreddit: string;
  title: string;
  url: string;
  excerpt: string;
  score: number | null;
};

export function CommunityViews({
  communities,
  view,
  threads = [],
  domain = "workspace",
}: {
  communities: RedditCommunity[];
  view: "visual" | "table";
  threads?: CommunityThread[];
  domain?: string;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return communities;
    return communities.filter((item) =>
      `${item.name} ${item.why}`.toLowerCase().includes(needle),
    );
  }, [communities, query]);

  return (
    <div className="reddit-communities">
      <input
        className="reddit-sheet-filter"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter subreddits"
        aria-label="Filter subreddits"
      />
      {filtered.length === 0 ? (
        <p className="reddit-empty">Nothing matches that.</p>
      ) : view === "table" ? (
        <CommunityTable communities={filtered} threads={threads} domain={domain} />
      ) : (
        <CommunityField communities={filtered} threads={threads} />
      )}
    </div>
  );
}

function CommunityField({
  communities,
  threads,
}: {
  communities: RedditCommunity[];
  threads: CommunityThread[];
}) {
  const ordered = useMemo(
    () => [...communities].sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name)),
    [communities],
  );
  const [open, setOpen] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const hideTimer = useRef<number | null>(null);
  const max = Math.max(...ordered.map((item) => item.mentions), 1);
  const min = Math.min(...ordered.map((item) => item.mentions), 0);
  const spread = max > min;
  const openItem = ordered.find((item) => item.name === open) ?? null;
  const openThreads = openItem ? threadsFor(openItem.name, threads) : [];

  function show(name: string, event: MouseEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    setOpen(name);
    setAnchor(event.currentTarget.getBoundingClientRect());
  }

  function scheduleHide() {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setOpen(null);
      setAnchor(null);
    }, 160);
  }

  function cancelHide() {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
  }

  useEffect(() => {
    if (!open) return;
    const hide = () => {
      setOpen(null);
      setAnchor(null);
    };
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [open]);

  return (
    <div className="reddit-field-view">
      <p className="reddit-field-note">Bigger means more posts in this lookup. Hover a community to see the threads.</p>
      <div className="reddit-bubbles">
        {ordered.map((item) => {
          const size = spread ? 64 + Math.sqrt(item.mentions / max) * 92 : 84;
          return (
            <a
              key={item.name}
              href={redditUrl(item.name)}
              className={item.mentions >= max * 0.5 && item.mentions > 1 ? "is-strong" : ""}
              style={{ width: size, height: size, fontSize: Math.max(11, Math.min(16, size / 7)) }}
              aria-label={`Open r/${item.name}`}
              onMouseEnter={(event) => show(item.name, event)}
              onMouseLeave={scheduleHide}
              onFocus={(event) => show(item.name, event)}
              onBlur={scheduleHide}
            >
              <span>r/{item.name}</span>
            </a>
          );
        })}
      </div>
      {openItem && anchor ? (
        <div
          className="reddit-bubble-pop"
          style={popStyle(anchor)}
          onMouseEnter={cancelHide}
          onMouseLeave={scheduleHide}
        >
          <p>r/{openItem.name}</p>
          {openThreads.length > 0 ? (
            <ul>
              {openThreads.map((thread) => (
                <li key={thread.id}>
                  <a href={thread.url}>{thread.title}</a>
                  {thread.score !== null ? <span>Score {thread.score}</span> : null}
                  {thread.excerpt && thread.excerpt !== thread.title ? <span>{clip(thread.excerpt)}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <span>No thread title was saved for this community.</span>
          )}
        </div>
      ) : null}
    </div>
  );
}

function CommunityTable({
  communities,
  threads,
  domain,
}: {
  communities: RedditCommunity[];
  threads: CommunityThread[];
  domain: string;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "mentions",
    dir: "desc",
  });
  const rows = useMemo(() => {
    const next = [...communities];
    next.sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      if (sort.key === "mentions") return (a.mentions - b.mentions) * dir;
      return a[sort.key].localeCompare(b[sort.key]) * dir;
    });
    return next;
  }, [communities, sort]);

  function choose(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "mentions" ? "desc" : "asc" },
    );
  }

  function exportCsv() {
    const body: Array<Array<string | number | null>> = [];
    for (const item of rows) {
      const matched = threadsFor(item.name, threads, 40);
      if (matched.length === 0) {
        body.push([item.name, item.mentions, item.why, "", "", ""]);
        continue;
      }
      for (const thread of matched) {
        body.push([item.name, item.mentions, item.why, thread.title, thread.url, thread.score]);
      }
    }
    downloadCsv(csvName(domain, "communities"), ["Subreddit", "Posts", "Why it fits", "Thread", "URL", "Score"], body);
  }

  return (
    <div className="reddit-sheet-wrap">
      <button type="button" className="reddit-quiet" onClick={exportCsv}>Export CSV</button>
      <div className="reddit-sheet">
        <table>
          <thead>
            <tr>
              <SortHeader label="Subreddit" sortKey="name" sort={sort} onChoose={choose} />
              <SortHeader label="Posts" sortKey="mentions" sort={sort} onChoose={choose} />
              <th>Threads</th>
              <SortHeader label="Why it fits" sortKey="why" sort={sort} onChoose={choose} />
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const matched = threadsFor(item.name, threads, 40);
              return (
                <tr key={item.name}>
                  <td>
                    <a href={redditUrl(item.name)}>r/{item.name}</a>
                  </td>
                  <td>{item.mentions}</td>
                  <td>
                    {matched.length > 0 ? (
                      <ul className="reddit-thread-list">
                        {matched.map((thread) => (
                          <li key={thread.id}>
                            <a href={thread.url}>{thread.title}</a>
                            {thread.score !== null ? <span>Score {thread.score.toLocaleString()}</span> : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{item.why}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SortHeader({
  label,
  sortKey,
  sort,
  onChoose,
}: {
  label: string;
  sortKey: SortKey;
  sort: { key: SortKey; dir: "asc" | "desc" };
  onChoose: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  return (
    <th aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onChoose(sortKey)}>
        {label}
        {active ? <span aria-hidden="true">{sort.dir === "asc" ? "↑" : "↓"}</span> : null}
      </button>
    </th>
  );
}

function threadsFor(name: string, threads: CommunityThread[], limit = 5) {
  const key = name.toLowerCase();
  return threads.filter((thread) => thread.subreddit.toLowerCase() === key).slice(0, limit);
}

function popStyle(rect: DOMRect): CSSProperties {
  const width = 340;
  const center = rect.left + rect.width / 2;
  const left = Math.min(Math.max(center, width / 2 + 16), window.innerWidth - width / 2 - 16);
  const below = rect.top < 220;
  return {
    left,
    top: below ? rect.bottom + 12 : rect.top - 12,
    transform: below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
  };
}

function clip(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= 140) return clean;
  return `${clean.slice(0, 137)}…`;
}

function redditUrl(name: string) {
  return `https://www.reddit.com/r/${encodeURIComponent(name)}`;
}
