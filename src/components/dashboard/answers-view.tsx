"use client";

import { useMemo, useState } from "react";
import { Menu } from "./menu";

export type AnswerRow = {
  id: string;
  createdAt: number;
  provider: string;
  category: string;
  sentiment: "positive" | "neutral" | "negative" | "unavailable";
  position: number | null;
  question: string;
  answer: string;
  competitors: string[];
  youMentioned: boolean;
  citations: { url: string; title: string | null; domain: string; path: string }[];
};

const sentiments = [
  { value: "", label: "Sentiment: All" },
  { value: "positive", label: "Positive" },
  { value: "neutral", label: "Neutral" },
  { value: "negative", label: "Negative" },
  { value: "unavailable", label: "Unavailable" },
];

export function AnswersView({
  rows,
  provider,
  category,
  providers,
  segments,
  onProvider,
  onCategory,
}: {
  rows: AnswerRow[];
  provider: string;
  category: string;
  providers: { name: string }[];
  segments: { name: string; count: number }[];
  onProvider: (value: string) => void;
  onCategory: (value: string) => void;
}) {
  const [sentiment, setSentiment] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string>("");
  const [copied, setCopied] = useState("");
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (sentiment && row.sentiment !== sentiment) return false;
      if (!needle) return true;
      return `${row.question} ${row.answer} ${row.provider}`.toLowerCase().includes(needle);
    });
  }, [rows, sentiment, query]);

  return (
    <section>
      <div className="dash-line">
        <div>
          <h2>Answers</h2>
          <p className="dash-copy">Recorded answer excerpts for the selected prompts.</p>
        </div>
        <input className="dash-search" value={query} placeholder="Search answers" onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="dash-filters">
        <Menu value={sentiment} options={sentiments} onChange={setSentiment} />
        <Menu
          value={provider}
          options={[{ value: "", label: "All providers" }, ...providers.map((item) => ({ value: item.name, label: item.name }))]}
          onChange={onProvider}
        />
        <Menu
          value={category}
          wide
          options={[{ value: "", label: "All segments" }, ...segments.map((item) => ({ value: item.name, label: item.name, count: item.count }))]}
          onChange={onCategory}
        />
        <button type="button" className="push" onClick={() => downloadCsv(shown)}>Download CSV</button>
      </div>
      <div className="answer-list">
        {shown.map((row) => {
          const expanded = open === row.id;
          return (
            <article key={row.id} className="answer-card">
              <header>
                <p>
                  {shortDate(row.createdAt)} · {row.provider}
                  {row.category ? ` · ${row.category}` : ""}
                </p>
                <p>
                  {row.position == null ? "Position unavailable" : `Position ${row.position}`}
                  <span>Framing unavailable</span>
                </p>
              </header>
              <h3>“{row.question}”</h3>
              <p className={expanded ? "answer-body" : "answer-body clamp"}>{row.answer || "This provider did not return an answer."}</p>
              <button type="button" className="text-button" onClick={() => setOpen(expanded ? "" : row.id)}>
                {expanded ? "Show less" : "Show full answer"}
                <Caret up={expanded} />
              </button>
              <footer>
                <p>
                  <span>Cited</span>
                  {row.citations.length ? row.citations.slice(0, 6).map((cite) => (
                    <a key={cite.url} href={cite.url} target="_blank" rel="noreferrer">
                      <img src={favicon(cite.domain)} alt="" />
                      {cite.domain}{cite.path === "/" ? "" : cite.path}
                    </a>
                  )) : <em>No citations recorded</em>}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(blockText(row)).then(() => {
                      setCopied(row.id);
                      window.setTimeout(() => setCopied(""), 1200);
                    });
                  }}
                >
                  {copied === row.id ? "Copied" : "Copy"}
                </button>
              </footer>
            </article>
          );
        })}
        {!shown.length ? <p className="dash-copy">No saved answers match this filter.</p> : null}
      </div>
    </section>
  );
}

function downloadCsv(rows: AnswerRow[]) {
  const header = ["date", "provider", "segment", "sentiment", "position", "question", "answer", "citations"];
  const lines = rows.map((row) => [
    new Date(row.createdAt).toISOString(),
    row.provider,
    row.category,
    row.sentiment,
    row.position == null ? "" : String(row.position),
    row.question,
    row.answer,
    row.citations.map((cite) => cite.url).join(" "),
  ].map(csv).join(","));
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "keyword-ninja-answers.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function blockText(row: AnswerRow) {
  const cites = row.citations.map((cite) => cite.url).join("\n");
  return `${row.question}\n\n${row.answer}${cites ? `\n\nCited\n${cites}` : ""}`;
}

function csv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export function shortDate(stamp: number) {
  const date = new Date(stamp);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

function favicon(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
}

function Caret({ up }: { up: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" data-up={up ? "true" : "false"}>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
