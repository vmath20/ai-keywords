"use client";

import { useMemo, useState } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const CAP = 50;

const intentLabel: Record<string, string> = {
  pain: "Problem",
  exploring: "Informational",
  ready: "Commercial",
  comparing: "Comparison",
  brand: "Brand",
};

type PromptRow = {
  _id: Id<"prompts">;
  question: string;
  category: string;
  intent: string;
  monitored: boolean;
};

export function PromptsView({
  projectId,
  prompts,
  topics,
  every,
  providerLabels,
}: {
  projectId: Id<"projects">;
  prompts: PromptRow[];
  topics: string[];
  every: string;
  providerLabels: string[];
}) {
  const update = useMutation(api.prompts.update);
  const remove = useMutation(api.prompts.remove);
  const add = useMutation(api.prompts.add);
  const addTopic = useMutation(api.projects.addTopic);
  const removeCategory = useMutation(api.prompts.removeCategory);
  const suggest = useAction(api.generate.suggestMore);
  const [editing, setEditing] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState("");
  const [nextTopic, setNextTopic] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const groups = useMemo(() => {
    const names = [...new Set([...topics, ...prompts.map((item) => item.category)])];
    return names.map((name) => ({ name, rows: prompts.filter((item) => item.category === name) }));
  }, [prompts, topics]);
  const tracked = prompts.filter((item) => item.monitored).length;
  const schedule = every === "day" ? "every day" : every === "month" ? "every month" : every === "week" ? "every week" : "when you rerun the scan";

  async function saveQuestion(id: Id<"prompts">) {
    const question = draft.replace(/\s+/g, " ").trim();
    if (question.length < 12) {
      setNote("Write a full question.");
      return;
    }
    await update({ promptId: id, question });
    setEditing("");
  }

  return (
    <section className="prompt-page">
      <div className="dash-line">
        <div>
          <h2>Edit prompts</h2>
          <p className="dash-copy">
            {prompts.length} prompts across {groups.length} topics. Keyword Ninja scans every tracked prompt {schedule}
            {providerLabels.length ? ` on ${providerLabels.join(", ")}` : ""}.
          </p>
        </div>
        <div className="dash-actions">
          <span className="cap">{Math.min(prompts.length, CAP)} of {CAP} prompts</span>
          <button
            type="button"
            disabled={busy || prompts.length >= CAP}
            onClick={() => {
              setBusy(true);
              setNote("");
              void suggest({ projectId })
                .then((result) => setNote(result.added ? `Added ${result.added} prompts.` : "No new prompts came back."))
                .catch((caught) => setNote(caught instanceof Error ? caught.message : "Could not suggest prompts."))
                .finally(() => setBusy(false));
            }}
          >
            {busy ? "Suggesting…" : "Suggest more prompts"}
          </button>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(prompts.map((item) => item.question).join("\n"))}
          >
            Copy prompts
          </button>
        </div>
      </div>
      {prompts.length >= CAP ? (
        <p className="dash-copy">You are tracking the maximum 50 prompts. Remove one to add another.</p>
      ) : null}
      <p className="dash-copy">Enter saves a prompt. Escape cancels. Removed prompts keep their answer history.</p>
      {note ? <p className="dash-notice">{note}</p> : null}
      <div className="dash-line">
        <span />
        {nextTopic ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = topicName.trim();
              if (name.length < 2) return;
              void addTopic({ projectId, name }).then(() => {
                setTopicName("");
                setNextTopic(false);
              });
            }}
          >
            <input
              className="dash-search"
              value={topicName}
              autoFocus
              placeholder="Topic name"
              onChange={(event) => setTopicName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setNextTopic(false);
              }}
            />
          </form>
        ) : (
          <button type="button" className="text-button" onClick={() => setNextTopic(true)}>New topic</button>
        )}
      </div>
      {groups.map((group) => (
        <section key={group.name} className="topic-block">
          <header>
            <strong>{group.name}</strong>
            <span>{group.rows.length} prompts</span>
            <button type="button" onClick={() => { setDraft(""); setAdding(group.name); }}>Add prompt</button>
            <button type="button" onClick={() => void removeCategory({ projectId, category: group.name })}>Remove topic</button>
          </header>
          {adding === group.name ? (
            <form
              className="prompt-edit"
              onSubmit={(event) => {
                event.preventDefault();
                const question = draft.trim();
                if (question.length < 12) return;
                void add({ projectId, question, category: group.name, intent: "exploring" }).then(() => {
                  setDraft("");
                  setAdding("");
                }).catch((caught) => setNote(caught instanceof Error ? caught.message : "Could not add that prompt."));
              }}
            >
              <input
                value={draft}
                autoFocus
                placeholder="Question a buyer would ask"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setAdding("");
                }}
              />
              <button type="submit">Save</button>
              <button type="button" onClick={() => setAdding("")}>Cancel</button>
            </form>
          ) : null}
          {group.rows.map((row) => (
            <article key={row._id} data-paused={row.monitored ? "false" : "true"}>
              {editing === row._id ? (
                <form
                  className="prompt-edit"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void saveQuestion(row._id);
                  }}
                >
                  <input
                    value={draft}
                    autoFocus
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setEditing("");
                    }}
                  />
                  <button type="submit">Save</button>
                  <button type="button" onClick={() => setEditing("")}>Cancel</button>
                </form>
              ) : (
                <>
                  <div>
                    <p>{row.question}</p>
                    <small>{intentLabel[row.intent] ?? row.intent}{row.monitored ? "" : " · Paused"}</small>
                  </div>
                  <div className="dash-actions">
                    <button type="button" onClick={() => { setEditing(row._id); setDraft(row.question); }}>Edit</button>
                    <button type="button" onClick={() => void update({ promptId: row._id, monitored: !row.monitored })}>
                      {row.monitored ? "Pause" : "Resume"}
                    </button>
                    <button type="button" onClick={() => void remove({ promptId: row._id })}>Remove</button>
                  </div>
                </>
              )}
            </article>
          ))}
        </section>
      ))}
    </section>
  );
}
