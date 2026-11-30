"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { lookupKeywords, type KeywordReport, type KeywordRow, type TrafficReport } from "@/app/keywords/lookup";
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
          {busy ? "Looking up…" : "Look up"}
        </button>
      </form>

      {error ? <p className="lookup-error">{error}</p> : null}

      {report ? (
        <section className="lookup-report">
          <div className="lookup-head">
            <div>
              <p className="lookup-kicker">Google search estimates</p>
              <h1>{report.domain}</h1>
              <p className="lookup-note">
                Visits are estimated Google search traffic, not the site’s own analytics. {report.total.toLocaleString()} ranking keywords in the US index.
              </p>
            </div>
            <dl className="lookup-stats">
              <div>
                <dt>US organic visits</dt>
                <dd>{report.traffic.organicVisits === null ? "—" : formatCompact(report.traffic.organicVisits)}</dd>
              </div>
              <div>
                <dt>US paid visits</dt>
                <dd>{report.traffic.paidVisits === null ? "—" : formatCompact(report.traffic.paidVisits)}</dd>
              </div>
              <div>
                <dt>Median CPC</dt>
                <dd>{report.rows.length ? money(median(report.rows.map((row) => row.cpc))) : "—"}</dd>
              </div>
            </dl>
          </div>

          <TrafficView traffic={report.traffic} />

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
        <p className="lookup-lead">Enter a domain. You get estimated Google visits, the pages and countries they come from, then the keywords behind them.</p>
      )}
    </div>
  );
}

const MISSING = ["Unique visitors", "Page views", "Pages / visit", "Visit duration", "Bounce rate"] as const;

function TrafficView({ traffic }: { traffic: TrafficReport }) {
  const sourcePeak = Math.max(1, traffic.organicVisits ?? 0, traffic.paidVisits ?? 0);
  const pagePeak = Math.max(1, ...traffic.pages.map((page) => page.visits));
  const countryPeak = Math.max(1, ...traffic.countries.map((country) => country.visits));
  const sources = [
    { label: "Organic search", visits: traffic.organicVisits },
    { label: "Paid search", visits: traffic.paidVisits },
  ];

  return (
    <div className="lookup-traffic">
      <dl className="lookup-metrics">
        {MISSING.map((name) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd data-missing="true">—</dd>
          </div>
        ))}
      </dl>
      <p className="lookup-note">
        Direct, referral, and social traffic are not in this source, and neither are the five measures above. The visit counts are estimated clicks from Google.
      </p>

      <div className="lookup-split">
        <div className="lookup-panel">
          <h2>Traffic sources · United States</h2>
          <ul className="lookup-bars">
            {sources.map((source) => (
              <li key={source.label}>
                <span>{source.label}</span>
                <span className="lookup-track">
                  <span style={{ width: `${source.visits ? Math.max(4, (source.visits / sourcePeak) * 100) : 0}%` }} />
                </span>
                <strong>{source.visits === null ? "—" : formatCompact(source.visits)}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div className="lookup-panel">
          <h2>Countries · organic</h2>
          {traffic.countries.length === 0 ? (
            <p className="lookup-empty">No country estimates came back.</p>
          ) : (
            <ul className="lookup-bars">
              {traffic.countries.map((country) => (
                <li key={country.label}>
                  <span>{country.label}</span>
                  <span className="lookup-track">
                    <span style={{ width: `${Math.max(4, (country.visits / countryPeak) * 100)}%` }} />
                  </span>
                  <strong>{formatCompact(country.visits)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lookup-panel lookup-pages">
        <h2>Pages · United States organic</h2>
        {traffic.pages.length === 0 ? (
          <p className="lookup-empty">No page estimates came back.</p>
        ) : (
          <ul className="lookup-bars">
            {traffic.pages.map((page) => (
              <li key={page.page}>
                <span>{page.page}</span>
                <span className="lookup-track">
                  <span style={{ width: `${Math.max(4, (page.visits / pagePeak) * 100)}%` }} />
                </span>
                <strong>{formatCompact(page.visits)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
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
