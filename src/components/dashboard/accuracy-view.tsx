"use client";

import type { AnswerRow } from "./answers-view";

export function AccuracyView({ rows, domain }: { rows: AnswerRow[]; domain: string }) {
  const host = domain.replace(/^www\./, "").toLowerCase();
  const providers = [...new Set(rows.map((row) => row.provider))];
  const lines = providers.map((provider) => {
    const mine = rows.filter((row) => row.provider === provider);
    const cited = mine.filter((row) => row.citations.length);
    const namesYou = mine.filter((row) => row.youMentioned);
    const citesYou = mine.filter((row) => row.citations.some((cite) => cite.domain === host || cite.domain.endsWith(`.${host}`)));
    return { provider, answers: mine.length, cited: cited.length, namesYou: namesYou.length, citesYou: citesYou.length };
  });
  const cited = rows.filter((row) => row.citations.length).length;

  return (
    <section>
      <h2>Accuracy</h2>
      <p className="dash-copy">
        How often an answer cites a source, names you, or cites your site. {rows.length} answers in this selection
        {rows.length ? `, ${cited} with at least one citation` : ""}.
      </p>
      <table className="sheet">
        <thead>
          <tr>
            <th>Provider</th>
            <th>Answers</th>
            <th>With citations</th>
            <th>Names you</th>
            <th>Cites your site</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((row) => (
            <tr key={row.provider}>
              <td>{row.provider}</td>
              <td>{row.answers}</td>
              <td>{row.cited}</td>
              <td>{row.namesYou}</td>
              <td>{row.citesYou}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!lines.length ? <p className="dash-copy">Accuracy fills in after a scan saves answers.</p> : null}
    </section>
  );
}
