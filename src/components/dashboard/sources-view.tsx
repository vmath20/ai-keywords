"use client";

import { useMemo, useState } from "react";
import { BrandMark } from "@/components/studio/chrome";
import { cleanDomain, useBrandLogos } from "@/components/onboard/use-logos";
import { shortDate, type AnswerRow } from "./answers-view";

const SOCIAL = new Set([
  "youtube.com",
  "youtu.be",
  "reddit.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "github.com",
  "pinterest.com",
  "threads.net",
]);

export function SourcesView({ rows, domain }: { rows: AnswerRow[]; domain: string }) {
  const [query, setQuery] = useState("");
  const [gap, setGap] = useState("");
  const yours = cleanDomain(domain);
  const citing = rows.filter((row) => row.citations.length);
  const domains = useMemo(() => rollup(citing), [citing]);
  const gaps = useMemo(() => placementGaps(rows, yours), [rows, yours]);
  const logoDomains = useMemo(
    () => [...new Set([...domains.map((item) => item.domain), ...gaps.map((item) => item.domain)])].slice(0, 30),
    [domains, gaps],
  );
  const logos = useBrandLogos(logoDomains);
  const needle = query.trim().toLowerCase();
  const visible = domains.filter((item) => !needle || item.domain.includes(needle));
  const selected = gaps.find((item) => item.domain === gap);

  if (selected) {
    return <GapDetail row={selected} answers={rows} onBack={() => setGap("")} />;
  }

  return (
    <section>
      <div className="dash-line">
        <div>
          <h2>Top citation domains</h2>
          <p className="dash-copy">Which sources AI engines cite when answering your prompts.</p>
        </div>
        <input className="dash-search" value={query} placeholder="Search domains" onChange={(event) => setQuery(event.target.value)} />
      </div>
      <table className="sheet">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Domain</th>
            <th>Category</th>
            <th>Share</th>
            <th>Supports</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((item, index) => (
            <tr key={item.domain}>
              <td>{index + 1}</td>
              <td className="domain-cell">
                <BrandMark name={item.domain} logoUrl={logos[item.domain] || favicon(item.domain)} />
                <span>{item.domain}</span>
                <button type="button" className="tiny" onClick={() => void navigator.clipboard.writeText(item.domain)}>Copy</button>
              </td>
              <td><span className={item.category === "Social" ? "tag social" : "tag"}>{item.category}</span></td>
              <td>{item.share.toFixed(1)}%</td>
              <td>{item.supports}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!visible.length ? <p className="dash-copy">No citations are saved for this filter.</p> : null}
      <h2>Placement gaps</h2>
      <p className="dash-copy">
        Sources that carried competing brands into answers where you did not appear, ranked by the answers each one was cited in.
      </p>
      <table className="sheet">
        <thead>
          <tr>
            <th>Domain</th>
            <th>Answers</th>
            <th>Prompts</th>
            <th>Competitors present</th>
            <th>Last seen</th>
          </tr>
        </thead>
        <tbody>
          {gaps.map((item) => (
            <tr key={item.domain} onClick={() => setGap(item.domain)}>
              <td className="domain-cell">
                <BrandMark name={item.domain} logoUrl={logos[item.domain] || favicon(item.domain)} />
                <span>{item.domain}</span>
              </td>
              <td>{item.answers}</td>
              <td>{item.prompts}</td>
              <td>{item.competitors.join(", ") || "—"}</td>
              <td>{shortDate(item.lastSeen)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!gaps.length ? <p className="dash-copy">No placement gaps in this selection. A gap is a cited source in an answer that names a competitor and does not name you.</p> : null}
    </section>
  );
}

function GapDetail({ row, answers, onBack }: { row: Gap; answers: AnswerRow[]; onBack: () => void }) {
  const pages = new Map<string, { path: string; url: string; answers: AnswerRow[] }>();
  for (const answer of answers) {
    if (answer.youMentioned || answer.competitors.length === 0) continue;
    for (const cite of answer.citations) {
      if (cite.domain !== row.domain) continue;
      const current = pages.get(cite.path || cite.url) ?? { path: cite.path || "/", url: cite.url, answers: [] };
      if (!current.answers.some((item) => item.id === answer.id)) current.answers.push(answer);
      pages.set(cite.path || cite.url, current);
    }
  }
  const list = [...pages.values()].sort((a, b) => b.answers.length - a.answers.length);
  return (
    <section>
      <button type="button" onClick={onBack}>Back to sources</button>
      <h2>{row.domain}</h2>
      <p className="dash-copy">
        Pages cited in answers that named a competitor and did not name you. {row.answers} answers · {row.prompts} prompts.
      </p>
      {list.map((page) => (
        <article key={page.url} className="answer-card">
          <header>
            <a href={page.url} target="_blank" rel="noreferrer">{page.path}</a>
          </header>
          <table className="sheet inner">
            <thead>
              <tr>
                <th>Prompt</th>
                <th>Provider</th>
                <th>Competitors</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {page.answers.map((answer) => (
                <tr key={answer.id}>
                  <td>{answer.question}</td>
                  <td>{answer.provider}</td>
                  <td>{answer.competitors.join(", ") || "—"}</td>
                  <td>{shortDate(answer.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      ))}
    </section>
  );
}

type DomainRollup = { domain: string; category: string; share: number; supports: number; answers: number };
type Gap = { domain: string; answers: number; prompts: number; competitors: string[]; lastSeen: number };

function rollup(rows: AnswerRow[]): DomainRollup[] {
  const total = rows.length;
  const map = new Map<string, { supports: number; answers: Set<string> }>();
  for (const row of rows) {
    const seen = new Set<string>();
    for (const cite of row.citations) {
      const current = map.get(cite.domain) ?? { supports: 0, answers: new Set<string>() };
      current.supports += 1;
      if (!seen.has(cite.domain)) {
        current.answers.add(row.id);
        seen.add(cite.domain);
      }
      map.set(cite.domain, current);
    }
  }
  return [...map.entries()]
    .map(([domain, item]) => ({
      domain,
      category: social(domain) ? "Social" : "Other",
      share: total ? Math.round((item.answers.size / total) * 1000) / 10 : 0,
      supports: item.supports,
      answers: item.answers.size,
    }))
    .sort((a, b) => b.share - a.share || b.supports - a.supports || a.domain.localeCompare(b.domain));
}

function placementGaps(rows: AnswerRow[], yours: string): Gap[] {
  const map = new Map<string, { answers: Set<string>; prompts: Set<string>; competitors: Set<string>; lastSeen: number }>();
  for (const row of rows) {
    if (row.youMentioned || row.competitors.length === 0) continue;
    const seen = new Set<string>();
    for (const cite of row.citations) {
      if (!cite.domain || cite.domain === yours || cite.domain.endsWith(`.${yours}`)) continue;
      if (seen.has(cite.domain)) continue;
      seen.add(cite.domain);
      const current = map.get(cite.domain) ?? { answers: new Set<string>(), prompts: new Set<string>(), competitors: new Set<string>(), lastSeen: 0 };
      current.answers.add(row.id);
      current.prompts.add(row.question);
      for (const name of row.competitors) current.competitors.add(name);
      current.lastSeen = Math.max(current.lastSeen, row.createdAt);
      map.set(cite.domain, current);
    }
  }
  return [...map.entries()]
    .map(([domain, item]) => ({
      domain,
      answers: item.answers.size,
      prompts: item.prompts.size,
      competitors: [...item.competitors],
      lastSeen: item.lastSeen,
    }))
    .sort((a, b) => b.answers - a.answers || a.domain.localeCompare(b.domain));
}

function social(domain: string) {
  return [...SOCIAL].some((name) => domain === name || domain.endsWith(`.${name}`));
}

function favicon(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}
