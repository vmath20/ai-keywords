"use client";

import { useState } from "react";
import Link from "next/link";
import { MARKETS } from "@/lib/geo/markets";
import { compactVolume, volumeTone } from "@/lib/geo/format";
import type { GeoReport } from "@/lib/geo/types";

const TABS = ["Board", "Prompts", "Mentions", "Audit"] as const;
type Tab = (typeof TABS)[number];

export function ReportDesk({
  report,
  checked,
}: {
  report: GeoReport;
  checked: string;
}) {
  const [tab, setTab] = useState<Tab>("Board");
  const max = Math.max(
    1,
    ...report.keywords.flatMap((keyword) =>
      MARKETS.map((market) => keyword.volumes[market.id] ?? 0),
    ),
  );
  const core = report.keywords.filter((keyword) => keyword.group === "core");
  const ideas = report.keywords.filter((keyword) => keyword.group === "idea");

  return (
    <div className="desk">
      <div className="desk-chrome">
        <span className="traffic" />
        <span className="traffic" />
        <span className="traffic" />
      </div>
      <header className="desk-bar">
        <div className="desk-brand">
          {report.brand.logoUrl ? (
            // Brand logos are remote files from Context.dev. next/image would need every host allowlisted.
            <img src={report.brand.logoUrl} alt="" className="desk-logo" />
          ) : (
            <span className="desk-logo desk-logo-fallback">
              {report.brand.name.slice(0, 1)}
            </span>
          )}
          <div className="min-w-0">
            <div className="desk-name">{report.brand.name}</div>
            <div className="desk-tagline">
              {report.brand.slogan || report.brand.description || report.domain}
            </div>
          </div>
        </div>
        <nav className="desk-tabs" aria-label="Report">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              className={item === tab ? "desk-tab is-on" : "desk-tab"}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="desk-meta">
          <span>{checked}</span>
          <Link href="/">New site</Link>
        </div>
      </header>

      {tab === "Board" ? (
        <div className="desk-body">
          <div className="board-label">AI volume by market</div>
          <div className="board-scroll">
            <div className="board-row board-head">
              <div />
              {MARKETS.map((market) => (
                <div key={market.id} className="market-head">
                  <span className="market-flag">{market.flag}</span>
                  <span>{market.name}</span>
                </div>
              ))}
            </div>
            <KeywordGroup title="People ask" count={core.length} keywords={core} max={max} />
            <KeywordGroup title="Ideas" count={ideas.length} keywords={ideas} max={max} />
          </div>
          <p className="desk-note">
            Each cell is monthly AI search volume for the local phrase. A check means a
            Google AI Overview names {report.brand.name}.
          </p>
        </div>
      ) : null}

      {tab === "Prompts" ? (
        <div className="desk-body desk-list">
          {report.keywords.map((keyword) => (
            <article key={keyword.id} className="list-row">
              <div>
                <div className="list-title">{keyword.label}</div>
                <div className="list-sub">
                  {keyword.group === "core" ? "People ask" : "Idea"} · US phrase “
                  {keyword.phrases.US || keyword.label}”
                </div>
              </div>
              <div className="list-stat">{compactVolume(keyword.volumes.US ?? 0)} US</div>
              <div className={keyword.named ? "pill pill-yes" : "pill"}>
                {keyword.named ? "Named" : "Not named"}
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {tab === "Mentions" ? (
        <div className="desk-body desk-list">
          <p className="desk-note">
            Google AI Overview, United States, for “{report.category}”.{" "}
            {report.mentionTotal.toLocaleString("en-US")} questions indexed,{" "}
            {report.mentions.length} shown.
          </p>
          {report.mentions.length === 0 ? (
            <p className="desk-note">No AI Overview questions came back for this category.</p>
          ) : null}
          {report.mentions.map((mention) => (
            <article key={mention.question} className="mention">
              <div className="mention-top">
                <h3>{mention.question}</h3>
                <span className={mention.brandNamed ? "pill pill-yes" : "pill pill-no"}>
                  {mention.brandNamed ? "Named" : "Missing"}
                </span>
              </div>
              {mention.answer ? <p>{mention.answer}</p> : null}
              {mention.competitorsNamed.length > 0 ? (
                <p className="list-sub">Also named: {mention.competitorsNamed.join(", ")}</p>
              ) : null}
              {mention.sources.length > 0 ? (
                <div className="source-row">
                  {mention.sources.map((source) => (
                    <a key={source.url || source.domain} href={source.url || undefined}>
                      {source.domain || source.title}
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {tab === "Audit" ? (
        <div className="desk-body audit">
          <div className="gauge-wrap">
            <Gauge score={report.score} />
            <div className="gauge-score">{report.score}</div>
            <div className="gauge-caption">/ 100</div>
            <div className={`verdict verdict-${report.verdict === "Strong" ? "high" : report.verdict === "Fair" ? "mid" : "low"}`}>
              {report.verdict}
            </div>
          </div>
          <ol className="findings">
            {report.findings.map((finding, index) => (
              <li key={finding}>
                <span>{index + 1}</span>
                <p>{finding}</p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {report.notes.length > 0 ? (
        <footer className="desk-foot">
          {report.notes.map((note) => (
            <span key={note}>{note}</span>
          ))}
        </footer>
      ) : null}
    </div>
  );
}

function KeywordGroup({
  title,
  count,
  keywords,
  max,
}: {
  title: string;
  count: number;
  keywords: GeoReport["keywords"];
  max: number;
}) {
  if (count === 0) return null;
  return (
    <section className="board-group">
      <div className="group-label">
        {title} <span>{count}</span>
      </div>
      {keywords.map((keyword) => (
        <div key={keyword.id} className="board-row">
          <div className="kw">
            <span className={`kw-vol tone-${volumeTone(keyword.volumes.US ?? 0, max)}`}>
              {keyword.volumes.US ? compactVolume(keyword.volumes.US) : "0"}
            </span>
            <span className="kw-label">{keyword.label}</span>
          </div>
          {MARKETS.map((market) => {
            const volume = keyword.volumes[market.id] ?? 0;
            const tone = volumeTone(volume, max);
            const named = market.id === "US" && keyword.named;
            return (
              <div
                key={market.id}
                className={`cell tone-${tone}`}
                title={`${keyword.phrases[market.id] || keyword.label}: ${volume.toLocaleString("en-US")}`}
              >
                <span>{volume ? compactVolume(volume) : "—"}</span>
                {named ? <i className="named-mark" aria-label="Brand named" /> : null}
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

function Gauge({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const length = 157;
  const color = clamped >= 70 ? "#3ddc84" : clamped >= 40 ? "#f5c451" : "#ff5d5d";
  return (
    <svg viewBox="0 0 120 72" className="gauge" aria-hidden>
      <path
        d="M10 64 A 50 50 0 0 1 110 64"
        stroke="#2a2a2e"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M10 64 A 50 50 0 0 1 110 64"
        stroke={color}
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(clamped / 100) * length} ${length}`}
      />
    </svg>
  );
}
