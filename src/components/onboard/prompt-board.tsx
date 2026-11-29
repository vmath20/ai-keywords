"use client";

import { ReactNode, useMemo, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { CATEGORIES, INTENTS, type IntentValue } from "@/lib/taxonomy";
import { errorText } from "@/lib/pending-site";

export function PromptBoard({
  projectId,
  notes,
  heading,
  lede,
  footer,
}: {
  projectId: Id<"projects">;
  notes: string[];
  heading: string;
  lede: string;
  footer?: ReactNode;
}) {
  const prompts = useQuery(api.prompts.list, { projectId });
  const update = useMutation(api.prompts.update);
  const remove = useMutation(api.prompts.remove);
  const add = useMutation(api.prompts.add);
  const regenerate = useAction(api.generate.writePrompts);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [intent, setIntent] = useState<IntentValue>("exploring");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const rows = prompts ?? [];
    return filter === "all" ? rows : rows.filter((row) => row.category === filter);
  }, [filter, prompts]);

  const groups = CATEGORIES.map((name) => ({
    name,
    rows: visible.filter((row) => row.category === name),
  })).filter((group) => group.rows.length > 0);

  const monitored = (prompts ?? []).filter((row) => row.monitored).length;

  async function run(label: string, work: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await work();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="studio">
      <div className="prompt-board">
      <div>
        <h1>{heading}</h1>
        <p className="lede">{lede}</p>
      </div>
      <div className="suggest-row">
        <select
          className="quiet-select"
          aria-label="Category"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="text-action"
          disabled={busy === "regenerate"}
          onClick={() => run("regenerate", () => regenerate({ projectId }))}
        >
          {busy === "regenerate" ? "Writing questions…" : "Suggest prompts again"}
        </button>
      </div>
      <div className="q-cols">
        <span>
          Prompts ({prompts?.length ?? 0})
          {monitored ? ` · ${monitored} monitored` : ""}
        </span>
        <span>Intent</span>
      </div>
      {notes[0] ? <p className="flow-note">{notes[0]}</p> : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      {prompts === undefined ? <p className="flow-note">Loading questions…</p> : null}
      {prompts && prompts.length === 0 ? (
        <p className="flow-note">No questions yet. Generate them from the company profile.</p>
      ) : null}
      {groups.map((group) => (
        <section key={group.name} className="topic" id={`topic-${group.name}`}>
          <h2>
            {group.name} ({group.rows.length})
          </h2>
          <ul>
            {group.rows.map((row) => (
              <li key={row._id} className="q-row">
                <div className="q-question">
                  <input
                    className="q-check"
                    type="checkbox"
                    checked={row.monitored}
                    aria-label="Monitor this question"
                    onChange={(event) =>
                      void update({ promptId: row._id, monitored: event.target.checked })
                    }
                  />
                  <input
                    className="q-text"
                    aria-label="Question"
                    defaultValue={row.question}
                    onBlur={(event) => {
                      const question = event.target.value.trim();
                      if (question && question !== row.question) {
                        void update({ promptId: row._id, question }).catch((caught) =>
                          setError(errorText(caught)),
                        );
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="q-delete"
                    onClick={() => void remove({ promptId: row._id })}
                  >
                    Delete
                  </button>
                </div>
                <label className="intent-pick">
                  <span className="dot" data-intent={row.intent} />
                  <select
                    aria-label="Intent"
                    value={row.intent}
                    onChange={(event) =>
                      void update({
                        promptId: row._id,
                        intent: event.target.value as IntentValue,
                      })
                    }
                  >
                    {INTENTS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </li>
            ))}
          </ul>
          <div className="topic-actions">
            <button
              type="button"
              className="text-action"
              onClick={() =>
                void run("remove", () =>
                  Promise.all(group.rows.map((row) => remove({ promptId: row._id }))),
                )
              }
            >
              Remove topic
            </button>
            <button
              type="button"
              className="text-action"
              onClick={() => {
                setCategory(group.name);
                document.getElementById("new-question")?.focus();
              }}
            >
              Add prompt
            </button>
          </div>
        </section>
      ))}
      <form
        className="add-row"
        onSubmit={(event) => {
          event.preventDefault();
          const question = draft.trim();
          if (!question) return;
          void run("add", async () => {
            await add({ projectId, question, category, intent });
            setDraft("");
          });
        }}
      >
        <label className="field">
          <span>New question</span>
          <input
            id="new-question"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Intent</span>
          <select
            value={intent}
            onChange={(event) => setIntent(event.target.value as IntentValue)}
          >
            {INTENTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn-next" type="submit" disabled={busy === "add"}>
          {busy === "add" ? "Adding…" : "Add prompt"}
        </button>
      </form>
      {footer}
      </div>
      <aside className="topic-rail">
        <p className="rail-kicker">Topics</p>
        <h2>Tracked topics</h2>
        <p className="lede">The groups of questions buyers can ask.</p>
        <ul>
          {groups.map((group) => (
            <li key={group.name}>
              <button
                type="button"
                onClick={() =>
                  document.getElementById(`topic-${group.name}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                {group.name}
                <span>{group.rows.length}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
