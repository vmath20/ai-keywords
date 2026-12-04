"use client";

import { FormEvent, useState } from "react";
import { mapQuestions, type BoardCell, type QuestionBoard } from "@/app/reddit/find";
import { downloadCsv } from "@/lib/csv";

export function QuestionBoard() {
  const [text, setText] = useState("");
  const [board, setBoard] = useState<QuestionBoard | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPicked(null);
    try {
      const next = await mapQuestions(text);
      setBoard(next);
      setError(next.error);
    } catch {
      setBoard(null);
      setError("The map failed.");
    } finally {
      setBusy(false);
    }
  }

  const selected = board && picked ? board.cells.find((cell) => cellKey(cell) === picked) ?? null : null;

  return (
    <section className="reddit-panel">
      <h1>Where it’s asked</h1>
      <p className="reddit-map-lead">
        Each row is a phrase you typed. Each column is a subreddit this search actually returned. The count is posts in that search, not how often the phrase is searched.
      </p>
      <form className="reddit-map-form" onSubmit={(event) => void submit(event)}>
        <label>
          <span>Phrases</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={"habit tracker\nbest habit app\nhow do you track habits"}
            required
          />
        </label>
        <button type="submit" disabled={busy || !text.trim()}>
          {busy ? <span className="reddit-dots" aria-hidden="true"><i /><i /><i /></span> : null}
          {busy ? "Searching" : "Map"}
        </button>
      </form>
      {error ? <p className="reddit-error">{error}</p> : null}
      {busy ? (
        <div className="reddit-skel reddit-skel-map" aria-busy="true">
          <span className="reddit-sr">Loading map</span>
          <div className="skel-table">
            <div className="skel skel-cell" />
            <div className="skel skel-cell" />
            <div className="skel skel-cell" />
            <div className="skel skel-cell" />
            <div className="skel skel-cell" />
            <div className="skel skel-cell" />
          </div>
        </div>
      ) : null}
      {!busy && board && !error && board.note ? <p className="reddit-empty">{board.note}</p> : null}
      {!busy && board && !error && board.subreddits.length === 0 ? <p className="reddit-empty">This search did not return a post in a specific community.</p> : null}
      {!busy && board && board.subreddits.length > 0 ? (
        <div className="reddit-map">
          <button
            type="button"
            className="reddit-quiet"
            onClick={() => {
              const body = board.cells.flatMap((cell) =>
                cell.links.length
                  ? cell.links.map((link) => [cell.phrase, cell.subreddit, cell.posts, cell.topScore, cell.topComments, link.title, link.url, link.score, link.comments])
                  : [[cell.phrase, cell.subreddit, cell.posts, cell.topScore, cell.topComments, "", "", "", ""]],
              );
              downloadCsv("reddit-map.csv", ["Phrase", "Subreddit", "Posts", "Top score", "Top replies", "Thread", "URL", "Score", "Replies"], body);
            }}
          >
            Export CSV
          </button>
          <table>
            <caption>Posts returned for each phrase, by subreddit</caption>
            <thead>
              <tr>
                <th scope="col">Phrase</th>
                {board.subreddits.map((name) => (
                  <th key={name} scope="col">
                    <a href={`https://www.reddit.com/r/${encodeURIComponent(name)}`}>r/{name}</a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {board.phrases.map((phrase) => (
                <tr key={phrase}>
                  <th scope="row">{phrase}</th>
                  {board.subreddits.map((name) => {
                    const cell = board.cells.find((item) => item.phrase === phrase && item.subreddit.toLowerCase() === name.toLowerCase());
                    const key = `${phrase}\n${name}`;
                    return (
                      <td key={name}>
                        {cell ? (
                          <button
                            type="button"
                            className={tone(cell.posts)}
                            aria-pressed={picked === key}
                            aria-label={`${cell.posts} posts for ${phrase} in r/${name}`}
                            onClick={() => setPicked(key)}
                          >
                            <strong>{cell.posts}</strong>
                            <span>{cell.topScore === null ? "No score" : `Score ${cell.topScore}`}</span>
                            <span>{cell.topComments === null ? "No replies" : `${cell.topComments} replies`}</span>
                          </button>
                        ) : (
                          <span className="reddit-map-empty">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {!busy && selected ? (
        <div className="reddit-map-detail">
          <h2>{selected.phrase} in r/{selected.subreddit}</h2>
          <ul>
            {selected.links.map((link) => (
              <li key={link.url}>
                <a href={link.url}>{link.title}</a>
                <span>
                  {link.score === null ? "No score" : `Score ${link.score}`}
                  {" · "}
                  {link.comments === null ? "No reply count" : `${link.comments} replies`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function cellKey(cell: BoardCell) {
  return `${cell.phrase}\n${cell.subreddit}`;
}

function tone(posts: number) {
  if (posts >= 4) return "is-many";
  if (posts >= 2) return "is-some";
  return "is-one";
}
