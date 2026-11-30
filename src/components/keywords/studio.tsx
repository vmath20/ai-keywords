"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { lookupKeywords, type KeywordReport, type KeywordRow } from "@/app/keywords/lookup";
const INTENTS = ["informational", "commercial", "transactional", "navigational"] as const;

export function KeywordStudio() {
  const { signOut } = useAuthActions();
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<KeywordReport | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sort, setSort] = useState<SortKey>("volume");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setReport(await lookupKeywords(website));
    } catch (caught) {
      setReport(null);
      setError(caught instanceof Error ? caught.message : "The keyword lookup failed.");
    } finally {
      setBusy(false);
    }
  }

  const rows = useMemo(() => (report ? sortRows(report.rows, sort) : []), [report, sort]);
  const byVolume = useMemo(
    () => (report ? [...report.rows].sort((a, b) => b.volume - a.volume) : []),
    [report],
  );
  const peak = Math.max(1, ...byVolume.map((row) => row.volume));

  return (
    <div className="lookup">
      <header className="lookup-bar">
        <Link href="/" className="lookup-mark">
          Keyword Ninja
        </Link>
        <button type="button" className="lookup-quiet" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>

      <form className="lookup-search" onSubmit={submit}>
        <label className="lookup-field">
          <span>Website</span>
          <input
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="stripe.com"
            inputMode="url"
            autoComplete="url"
            required
          />
        </label>
        <button type="submit" disabled={busy || !website.trim()}>
          {busy ? "Looking up…" : "Show keywords"}
        </button>
      </form>

      {error ? <p className="lookup-error">{error}</p> : null}

      {report ? (
        <section className="lookup-report">
          <div className="lookup-head">
            <div>
              <p className="lookup-kicker">Google · United States</p>
              <h1>{report.domain}</h1>
              <p className="lookup-note">
                {report.total.toLocaleString()} ranking keywords in the index. Showing the {report.rows.length} with the highest search volume.
              </p>
            </div>
            <dl className="lookup-stats">
              <div>
                <dt>Monthly searches</dt>
                <dd>{formatCompact(sum(report.rows, "volume"))}</dd>
              </div>
              <div>
                <dt>Median CPC</dt>
                <dd>{money(median(report.rows.map((row) => row.cpc)))}</dd>
              </div>
              <div>
                <dt>Est. traffic</dt>
                <dd>{formatCompact(sum(report.rows, "traffic"))}</dd>
              </div>
            </dl>
          </div>

          {report.rows.length === 0 ? (
            <p className="lookup-empty">No Google ranking keywords came back for this domain.</p>
          ) : (
            <>
              <div className="lookup-split">
                <div className="lookup-panel">
                  <h2>Search volume</h2>
                  <ul className="lookup-bars">
                    {byVolume.slice(0, 8).map((row) => (
                      <li key={row.keyword}>
                        <span>{row.keyword}</span>
                        <span className="lookup-track">
                          <span style={{ width: `${Math.max(4, (row.volume / peak) * 100)}%` }} />
                        </span>
                        <strong>{formatCompact(row.volume)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lookup-panel">
                  <h2>Intent</h2>
                  <ul className="lookup-intents">
                    {INTENTS.map((intent) => {
                      const count = report.rows.filter((row) => row.intent === intent).length;
                      return (
                        <li key={intent}>
                          <span>{label(intent)}</span>
                          <strong>{count}</strong>
                          <span className="lookup-track">
                            <span style={{ width: `${report.rows.length ? (count / report.rows.length) * 100 : 0}%` }} />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="lookup-table-wrap">
                <table className="lookup-table">
                  <thead>
                    <tr>
                      <SortHead current={sort} id="keyword" onSort={setSort}>Keyword</SortHead>
                      <SortHead current={sort} id="volume" onSort={setSort}>Volume</SortHead>
                      <SortHead current={sort} id="cpc" onSort={setSort}>CPC</SortHead>
                      <SortHead current={sort} id="intent" onSort={setSort}>Type</SortHead>
                      <SortHead current={sort} id="difficulty" onSort={setSort}>Difficulty</SortHead>
                      <SortHead current={sort} id="position" onSort={setSort}>Position</SortHead>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.keyword}>
                        <td>{row.keyword}</td>
                        <td>{row.volume.toLocaleString()}</td>
                        <td>{money(row.cpc)}</td>
                        <td><em data-intent={row.intent}>{label(row.intent)}</em></td>
                        <td>{row.difficulty === null ? "—" : row.difficulty}</td>
                        <td>{row.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      ) : (
        <p className="lookup-lead">Enter a domain. The list is the keywords it ranks for on Google, with search volume, cost per click, and search intent.</p>
      )}
    </div>
  );
}

type SortKey = "keyword" | "volume" | "cpc" | "intent" | "difficulty" | "position";

function SortHead({
  current,
  id,
  onSort,
  children,
}: {
  current: SortKey;
  id: SortKey;
  onSort: (id: SortKey) => void;
  children: string;
}) {
  return (
    <th>
      <button type="button" data-on={current === id} onClick={() => onSort(id)}>
        {children}
      </button>
    </th>
  );
}

function sortRows(rows: KeywordRow[], key: SortKey) {
  const copy = [...rows];
  copy.sort((a, b) => {
    if (key === "keyword" || key === "intent") return a[key].localeCompare(b[key]);
    const left = a[key] ?? -1;
    const right = b[key] ?? -1;
    return right - left;
  });
  return copy;
}

function sum(rows: KeywordRow[], key: "volume" | "traffic") {
  return rows.reduce((total, row) => total + row[key], 0);
}

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function formatCompact(value: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function money(value: number) {
  return new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function label(intent: string) {
  return intent.slice(0, 1).toUpperCase() + intent.slice(1);
}
