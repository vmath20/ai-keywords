"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { lookupKeywords, type KeywordReport, type KeywordRow, type PageBrief, type TrafficReport } from "@/app/keywords/lookup";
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
          {busy ? "Comparing pages…" : "Find pages"}
        </button>
      </form>

      {error ? <p className="lookup-error">{error}</p> : null}

      {report ? (
        <section className="lookup-report">
          <div className="lookup-head">
            <div>
              <p className="lookup-kicker">Pages to change</p>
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

          <Work briefs={report.briefs} />

          <TrafficView traffic={report.traffic} rows={report.rows} />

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
        <p className="lookup-lead">Enter a domain. You get three pages to edit, the query each one should win, the page already ahead of it, and the sections that page has which yours does not.</p>
      )}
    </div>
  );
}

function Work({ briefs }: { briefs: PageBrief[] }) {
  return (
    <section className="lookup-work">
      <h2>Do these three</h2>
      <p className="lookup-caption">Each card is a page to edit. The sections are copied from the page currently ahead of it on Google.</p>
      {briefs.length === 0 ? (
        <p className="lookup-empty">No page to change came back. The keyword table below is what the index returned.</p>
      ) : (
        <ol className="lookup-jobs">
          {briefs.map((brief, index) => (
            <li key={brief.keyword}>
              <p className="lookup-kicker">{index + 1}</p>
              <h3>{brief.keyword}</h3>
              <p>
                {brief.position ? `You rank ${brief.position}.` : "You do not rank for this."}
                {` ${formatCompact(brief.volume)} searches a month. ${money(brief.cpc)} CPC.`}
                {brief.difficulty == null ? "" : ` Difficulty ${Math.round(brief.difficulty)}.`}
                {brief.intent === "unspecified" ? "" : ` ${label(brief.intent)}.`}
              </p>
              {brief.yourUrl ? (
                <p>
                  Edit <a href={brief.yourUrl}>{shortPath(brief.yourUrl)}</a>
                  {brief.yourHeading ? `. Its heading is “${brief.yourHeading}”.` : "."}
                </p>
              ) : null}
              {brief.yourHeading && brief.rival && headingMissesQuery(brief.yourHeading, brief.keyword) && headingHasQuery(brief.rival.title, brief.keyword) ? (
                <p>Put the query in that heading. The page ahead of you uses “{brief.rival.title}”.</p>
              ) : null}
              {brief.rival ? (
                <p>
                  Beat <a href={brief.rival.url}>{brief.rival.title}</a>
                  {` on ${brief.rival.domain}. It is result ${brief.rival.position}.`}
                </p>
              ) : (
                <p>The current Google result for this query did not come back.</p>
              )}
              {brief.missing.length > 0 ? (
                <>
                  <p>Add these sections. They are on that page and not on yours.</p>
                  <ul className="lookup-missing">
                    {brief.missing.map((heading) => (
                      <li key={heading}>{heading}</li>
                    ))}
                  </ul>
                </>
              ) : brief.rival && brief.yourUrl ? (
                <p>The two pages did not return headings to compare.</p>
              ) : null}
              {brief.alsoSearch.length > 0 ? <p>People also search {brief.alsoSearch.join(", ")}.</p> : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function headingHasQuery(title: string, keyword: string) {
  const words = keyword.toLowerCase().split(/\s+/).filter((word) => word.length > 3);
  if (!words.length) return false;
  const hay = title.toLowerCase();
  return words.every((word) => hay.includes(word));
}

function headingMissesQuery(title: string, keyword: string) {
  const words = keyword.toLowerCase().split(/\s+/).filter((word) => word.length > 3);
  if (!words.length) return false;
  const hay = title.toLowerCase();
  return words.some((word) => !hay.includes(word));
}

function shortPath(url: string) {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? parsed.hostname : `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname}`;
    return path.length > 64 ? `${path.slice(0, 61)}…` : path;
  } catch {
    return url;
  }
}

function TrafficView({ traffic, rows }: { traffic: TrafficReport; rows: KeywordRow[] }) {
  const pagePeak = Math.max(1, ...traffic.pages.map((page) => page.visits));
  const countryPeak = Math.max(1, ...traffic.countries.map((country) => country.visits));
  const organicKeywords = [...rows].sort((a, b) => b.traffic - a.traffic || b.volume - a.volume).slice(0, 12);
  const bandPeak = Math.max(1, ...traffic.organicBands.map((band) => band.keywords), ...traffic.paidBands.map((band) => band.keywords));
  const month = traffic.month;

  return (
    <div className="lookup-traffic">
      <dl className="lookup-metrics">
        <Metric label={month ? `Organic clicks · ${month.label}` : "Organic clicks"} value={count(month?.organicClicks)} />
        <Metric label={month ? `Paid clicks · ${month.label}` : "Paid clicks"} value={count(month?.paidClicks)} />
        <Metric label="Ad budget" value={month?.adBudget == null ? "—" : money(month.adBudget)} />
        <Metric label="Avg. organic rank" value={rank(month?.averageOrganicRank)} />
        <Metric label="Avg. ad rank" value={rank(month?.averageAdRank)} />
      </dl>
      <p className="lookup-note">
        {month ? `${month.label}, United States, from SpyFu.` : "United States."} Organic clicks, paid clicks, ad budget, and average rank are monthly Google search figures. Unique visitors, page views, pages per visit, visit duration, and bounce rate are not published for a domain without its own analytics.
      </p>

      <div className="lookup-panel">
        <h2>Organic search · where the rankings sit</h2>
        {traffic.organicBands.length === 0 ? (
          <p className="lookup-empty">No organic rank breakdown came back.</p>
        ) : (
          <ul className="lookup-bars">
            {traffic.organicBands.map((band) => (
              <li key={band.label}>
                <span>{band.label}</span>
                <span className="lookup-track">
                  <span style={{ width: `${Math.max(4, (band.keywords / bandPeak) * 100)}%` }} />
                </span>
                <strong>{band.keywords.toLocaleString()}</strong>
              </li>
            ))}
          </ul>
        )}
        <KeywordTable
          caption="Keywords sending the estimated organic visits"
          rows={organicKeywords.map((row) => [
            row.keyword,
            String(row.position),
            row.volume.toLocaleString(),
            formatCompact(row.traffic),
            money(row.cpc),
            label(row.intent),
          ])}
          headers={["Keyword", "Position", "Volume", "Est. visits", "CPC", "Type"]}
        />
      </div>

      <div className="lookup-panel lookup-pages">
        <h2>
          Paid search
          {traffic.paidKeywordTotal ? ` · ${traffic.paidKeywordTotal.toLocaleString()} keywords` : ""}
          {month?.adsPurchased != null ? ` · ${Math.round(month.adsPurchased).toLocaleString()} ads purchased` : ""}
        </h2>
        {traffic.paidBands.length > 0 ? (
          <ul className="lookup-bars">
            {traffic.paidBands.map((band) => (
              <li key={band.label}>
                <span>{band.label}</span>
                <span className="lookup-track">
                  <span style={{ width: `${Math.max(4, (band.keywords / bandPeak) * 100)}%` }} />
                </span>
                <strong>{band.keywords.toLocaleString()}</strong>
              </li>
            ))}
          </ul>
        ) : null}
        {traffic.paidKeywords.length === 0 ? (
          <p className="lookup-empty">No paid keywords came back.</p>
        ) : (
          <KeywordTable
            caption="Highest-volume Google Ads keywords"
            headers={["Keyword", "Volume", "Exact CPC", "Monthly clicks", "Monthly cost", "Competitors"]}
            rows={traffic.paidKeywords.map((row) => [
              row.keyword,
              row.volume.toLocaleString(),
              row.cpc == null ? "—" : money(row.cpc),
              row.clicks == null ? "—" : formatCompact(row.clicks),
              row.cost == null ? "—" : money(row.cost),
              row.competitors == null ? "—" : String(Math.round(row.competitors)),
            ])}
          />
        )}
      </div>

      <div className="lookup-split">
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
    </div>
  );
}

function Metric({ label: name, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd data-missing={value === "—" ? "true" : "false"}>{value}</dd>
    </div>
  );
}

function KeywordTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: string[][] }) {
  if (!rows.length) return null;
  return (
    <div className="lookup-table-wrap">
      <p className="lookup-caption">{caption}</p>
      <table className="lookup-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => (
                <td key={`${row[0]}-${index}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function count(value: number | null | undefined) {
  return value == null ? "—" : formatCompact(value);
}

function rank(value: number | null | undefined) {
  return value == null ? "—" : value.toFixed(1);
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
