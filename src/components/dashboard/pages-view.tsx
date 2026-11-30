"use client";

import { useMemo, useState } from "react";
import { shortDate, type AnswerRow } from "./answers-view";

type SitePage = { path: string; source: "sitemap" | "crawl" | "citation" | "shipped" };

export function PagesView({
  domain,
  pages,
  answers,
  connected,
  onConnect,
}: {
  domain: string;
  pages: SitePage[];
  answers: AnswerRow[];
  connected: boolean;
  onConnect: () => void;
}) {
  const [kind, setKind] = useState<"all" | "blog" | "shipped">("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const host = domain.replace(/^www\./, "").toLowerCase();
  const stats = useMemo(() => citeStats(answers, host), [answers, host]);
  const merged = useMemo(() => {
    const byPath = new Map<string, SitePage>();
    for (const page of pages) byPath.set(page.path, page);
    for (const path of stats.keys()) {
      if (!byPath.has(path)) byPath.set(path, { path, source: "citation" });
    }
    return [...byPath.values()];
  }, [pages, stats]);
  const needle = query.trim().toLowerCase();
  const filtered = merged.filter((page) => {
    if (kind === "blog" && !isBlog(page.path)) return false;
    if (kind === "shipped" && page.source !== "shipped") return false;
    return !needle || page.path.toLowerCase().includes(needle);
  });
  const shown = expanded ? filtered : filtered.slice(0, 8);
  const origins = new Set(pages.map((page) => page.source));
  const note = origins.has("sitemap")
    ? `Pages come from the sitemap on ${domain}.`
    : origins.has("crawl")
      ? `No sitemap was found on ${domain}, so this list shows cited pages and pages Keyword Ninja has crawled.`
      : `No sitemap was found on ${domain} yet, so this list shows pages cited in AI answers.`;

  return (
    <section>
      <div className="dash-line">
        <div>
          <h2>Pages</h2>
          <p className="dash-copy">Every page on {domain} and how often AI answers cite it.</p>
        </div>
        <div className="dash-actions">
          <div className="segment">
            <button type="button" data-on={kind === "all" ? "true" : "false"} onClick={() => setKind("all")}>All</button>
            <button type="button" data-on={kind === "blog" ? "true" : "false"} onClick={() => setKind("blog")}>Blog</button>
            <button type="button" data-on={kind === "shipped" ? "true" : "false"} onClick={() => setKind("shipped")}>Shipped by Keyword Ninja</button>
          </div>
          <input className="dash-search" value={query} placeholder="Search pages" onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>
      <p className="dash-connect">
        {connected
          ? "Google Search Console is connected. Indexed pages and their search traffic are on the Search tab."
          : "Connect Google Search Console to see which pages Google has indexed and the search traffic each page gets."}
        {connected ? null : <button type="button" onClick={onConnect}>Connect Search Console</button>}
      </p>
      <p className="dash-copy">{note}</p>
      <table className="sheet">
        <thead>
          <tr>
            <th>Page</th>
            <th>Citations</th>
            <th>Answers</th>
            <th>Providers</th>
            <th>Last cited</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((page) => {
            const stat = stats.get(page.path);
            return (
              <tr key={page.path}>
                <td>{page.path}</td>
                <td>{stat?.citations ?? 0}</td>
                <td>{stat?.answers ?? 0}</td>
                <td>{stat?.providers.length ? stat.providers.join(", ") : "—"}</td>
                <td>{stat?.last ? shortDate(stat.last) : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!filtered.length ? (
        <p className="dash-copy">
          {kind === "shipped"
            ? "Keyword Ninja has not published pages for this site yet."
            : "No pages match this filter."}
        </p>
      ) : null}
      {filtered.length > 8 ? (
        <div className="dash-line">
          <button type="button" onClick={() => setExpanded((value) => !value)}>{expanded ? "Collapse" : "Expand"}</button>
          <span className="dash-quiet">Showing {shown.length} of {filtered.length} pages</span>
        </div>
      ) : null}
    </section>
  );
}

function citeStats(rows: AnswerRow[], host: string) {
  const map = new Map<string, { citations: number; answers: number; providers: string[]; last: number }>();
  for (const row of rows) {
    const seen = new Set<string>();
    for (const cite of row.citations) {
      if (cite.domain !== host && !cite.domain.endsWith(`.${host}`)) continue;
      const path = cite.path || "/";
      const current = map.get(path) ?? { citations: 0, answers: 0, providers: [], last: 0 };
      current.citations += 1;
      if (!seen.has(path)) {
        current.answers += 1;
        seen.add(path);
      }
      if (!current.providers.includes(row.provider)) current.providers.push(row.provider);
      current.last = Math.max(current.last, row.createdAt);
      map.set(path, current);
    }
  }
  return map;
}

function isBlog(path: string) {
  return /\/(blog|blogs|articles|article|posts|news)(\/|$)/i.test(path);
}
