"use client";

import { useEffect, useMemo, useState } from "react";
import type { RedditCommunity } from "@/app/reddit/find";

type SortKey = "name" | "mentions" | "why";

export function CommunityViews({
  communities,
  view,
}: {
  communities: RedditCommunity[];
  view: "visual" | "table";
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
        <CommunityTable communities={filtered} />
      ) : (
        <CommunityField communities={filtered} />
      )}
    </div>
  );
}

function CommunityField({ communities }: { communities: RedditCommunity[] }) {
  const ordered = useMemo(
    () => [...communities].sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name)),
    [communities],
  );
  const [picked, setPicked] = useState(ordered[0]?.name ?? "");

  useEffect(() => {
    if (!ordered.some((item) => item.name === picked)) setPicked(ordered[0]?.name ?? "");
  }, [ordered, picked]);

  const selected = ordered.find((item) => item.name === picked) ?? null;
  const max = Math.max(...ordered.map((item) => item.mentions), 1);
  const min = Math.min(...ordered.map((item) => item.mentions), 0);
  const spread = max > min;

  return (
    <div className="reddit-field-view">
      <p className="reddit-field-note">Bigger means more posts in this lookup.</p>
      <div className="reddit-bubbles">
        {ordered.map((item) => {
          const size = spread ? 64 + Math.sqrt(item.mentions / max) * 92 : 84;
          return (
            <button
              key={item.name}
              type="button"
              className={item.mentions >= max * 0.5 && item.mentions > 1 ? "is-strong" : ""}
              style={{ width: size, height: size, fontSize: Math.max(11, Math.min(16, size / 7)) }}
              aria-pressed={picked === item.name}
              aria-label={`r/${item.name}, ${item.mentions} post${item.mentions === 1 ? "" : "s"}`}
              onClick={() => setPicked(item.name)}
            >
              <span>r/{item.name}</span>
            </button>
          );
        })}
      </div>
      {selected ? (
        <div className="reddit-field-detail">
          <a href={redditUrl(selected.name)}>r/{selected.name}</a>
          <p>
            {selected.mentions} post{selected.mentions === 1 ? "" : "s"} in this lookup
          </p>
          <p>{selected.why}</p>
        </div>
      ) : null}
    </div>
  );
}

function CommunityTable({ communities }: { communities: RedditCommunity[] }) {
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

  return (
    <div className="reddit-sheet">
      <table>
        <thead>
          <tr>
            <SortHeader label="Subreddit" sortKey="name" sort={sort} onChoose={choose} />
            <SortHeader label="Posts" sortKey="mentions" sort={sort} onChoose={choose} />
            <SortHeader label="Why it fits" sortKey="why" sort={sort} onChoose={choose} />
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.name}>
              <td>
                <a href={redditUrl(item.name)}>r/{item.name}</a>
              </td>
              <td>{item.mentions}</td>
              <td>{item.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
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

function redditUrl(name: string) {
  return `https://www.reddit.com/r/${encodeURIComponent(name)}`;
}
