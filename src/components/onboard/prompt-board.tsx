"use client";

import { ReactNode, useMemo, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { CATEGORIES, INTENTS, type IntentValue } from "@/lib/taxonomy";
import { errorText } from "@/lib/pending-site";

const intentLabel = Object.fromEntries(INTENTS.map((item) => [item.value, item.label]));

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 4.5h10M6.5 4.5V3.2h3V4.5M4.5 4.5l.5 8.2h6l.5-8.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function IntentMenu({
  value,
  onChange,
}: {
  value: IntentValue;
  onChange: (value: IntentValue) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="intent">
      <button type="button" className="intent-btn" aria-label="Intent" onClick={() => setOpen((current) => !current)}>
        <em className="dot" data-intent={value} />
        <span>{intentLabel[value]}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
      {open ? (
        <div className="intent-menu" role="listbox">
          {INTENTS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="option"
              data-on={item.value === value ? "true" : "false"}
              onClick={() => {
                onChange(item.value);
                setOpen(false);
              }}
            >
              <em className="dot" data-intent={item.value} />
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PromptBoard({
  projectId,
  notes,
  heading,
  lede,
  extraTopics = [],
  footer,
}: {
  projectId: Id<"projects">;
  notes: string[];
  heading: string;
  lede: string;
  extraTopics?: string[];
  footer?: ReactNode;
}) {
  const prompts = useQuery(api.prompts.list, { projectId });
  const update = useMutation(api.prompts.update);
  const remove = useMutation(api.prompts.remove);
  const add = useMutation(api.prompts.add);
  const addTopic = useMutation(api.projects.addTopic);
  const removeTopic = useMutation(api.projects.removeTopic);
  const regenerate = useAction(api.generate.writePrompts);
  const [adding, setAdding] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [topicName, setTopicName] = useState("");
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const groups = useMemo(() => {
    const rows = prompts ?? [];
    const names = [...CATEGORIES, ...extraTopics, ...rows.map((row) => row.category)];
    const unique: string[] = [];
    for (const name of names) {
      if (name && !unique.includes(name)) unique.push(name);
    }
    return unique
      .map((name) => ({ name, rows: rows.filter((row) => row.category === name) }))
      .filter((group) => group.rows.length > 0 || extraTopics.includes(group.name));
  }, [extraTopics, prompts]);

  function flash() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1200);
  }

  async function run(label: string, work: () => Promise<unknown>) {
    setBusy(label);
    setError("");
    try {
      await work();
      flash();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <h1>{heading}</h1>
      <p className="studio-copy">{lede}</p>
      <div className="q-tools">
        {saved ? <span className="saved">Saved</span> : null}
        <button
          type="button"
          className="suggest"
          disabled={busy === "regenerate"}
          onClick={() => run("regenerate", () => regenerate({ projectId }))}
        >
          {busy === "regenerate" ? "Writing…" : "Suggest prompts again"}
        </button>
      </div>
      {notes[0] ? <p className="hint">{notes[0]}</p> : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      {prompts === undefined ? <p className="hint">Loading questions…</p> : null}
      {prompts && prompts.length === 0 && groups.length === 0 ? (
        <p className="hint">No questions yet. Generate them from the company profile.</p>
      ) : null}
      {groups.length > 0 ? (
        <div className="q-cols">
          <span>Prompts ({prompts?.length ?? 0})</span>
          <span>Intent</span>
        </div>
      ) : null}
      {groups.map((group, index) => (
        <section key={group.name} className="topic-block" id={`topic-${index}`}>
          <div className="topic-head">
            <button
              type="button"
              className="topic-arrow"
              aria-label="Previous category"
              disabled={index === 0}
              onClick={() => document.getElementById(`topic-${index - 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              ‹
            </button>
            <h2>
              {group.name} ({group.rows.length})
            </h2>
            <button
              type="button"
              className="topic-arrow"
              aria-label="Next category"
              disabled={index === groups.length - 1}
              onClick={() => document.getElementById(`topic-${index + 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              ›
            </button>
          </div>
          {group.rows.map((row) => (
            <div key={row._id} className="q-line">
              <div className="question-wrap">
                <input
                  className="monitor"
                  type="checkbox"
                  checked={row.monitored}
                  aria-label="Monitor this question"
                  onChange={(event) => {
                    void update({ promptId: row._id, monitored: event.target.checked }).then(flash);
                  }}
                />
                <input
                  className="question"
                  aria-label="Question"
                  defaultValue={row.question}
                  onBlur={(event) => {
                    const question = event.target.value.trim();
                    if (question && question !== row.question) {
                      void update({ promptId: row._id, question }).then(flash).catch((caught) => setError(errorText(caught)));
                    }
                  }}
                />
              </div>
              <IntentMenu
                value={row.intent}
                onChange={(intent) => {
                  void update({ promptId: row._id, intent }).then(flash);
                }}
              />
              <button
                type="button"
                className="trash"
                aria-label="Delete question"
                onClick={() => void remove({ promptId: row._id }).then(flash)}
              >
                <TrashIcon />
              </button>
            </div>
          ))}
          {adding === group.name ? (
            <form
              className="q-line"
              onSubmit={(event) => {
                event.preventDefault();
                const question = draft.trim();
                if (!question) return;
                void run("add", async () => {
                  await add({ projectId, question, category: group.name, intent: "exploring" });
                  setDraft("");
                  setAdding(null);
                });
              }}
            >
              <input
                className="question"
                autoFocus
                placeholder="New question"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
            </form>
          ) : null}
          <div className="topic-links">
            <button
              type="button"
              className="text-link"
              onClick={() =>
                void run("remove", async () => {
                  await Promise.all(group.rows.map((row) => remove({ promptId: row._id })));
                  await removeTopic({ projectId, name: group.name });
                })
              }
            >
              Remove topic
            </button>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setAdding(group.name);
                setDraft("");
              }}
            >
              Add prompt
            </button>
          </div>
        </section>
      ))}
      <form
        className="new-topic"
        onSubmit={(event) => {
          event.preventDefault();
          const name = topicName.trim();
          if (!name) return;
          void run("topic", async () => {
            await addTopic({ projectId, name });
            setTopicName("");
          });
        }}
      >
        <input className="jam-input" placeholder="New topic" value={topicName} onChange={(event) => setTopicName(event.target.value)} />
        <button type="submit" className="text-link">
          Add topic
        </button>
      </form>
      {footer}
    </div>
  );
}
