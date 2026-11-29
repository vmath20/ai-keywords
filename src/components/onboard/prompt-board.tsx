"use client";

import { useMemo, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { CATEGORIES, INTENTS, type IntentValue } from "@/lib/taxonomy";
import { errorText } from "@/lib/pending-site";
import { Button } from "@/components/arc/button/button";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import { Input } from "@/components/arc/input/input";
import { Select } from "@/components/arc/select/select";

const intentOptions = INTENTS.map((item) => ({ value: item.value, label: item.label }));
const categoryOptions = CATEGORIES.map((item) => ({ value: item, label: item }));

export function PromptBoard({
  projectId,
  notes,
}: {
  projectId: Id<"projects">;
  notes: string[];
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
    <div className="prompt-board">
      <div className="board-tools">
        <Select
          label="Category"
          value={filter}
          onValueChange={setFilter}
          options={[{ value: "all", label: "All categories" }, ...categoryOptions]}
        />
        <p>
          {prompts?.length ?? 0} questions · {monitored} monitored
        </p>
        <Button
          variant="secondary"
          loading={busy === "regenerate"}
          onClick={() =>
            run("regenerate", () => regenerate({ projectId }))
          }
        >
          Suggest prompts again
        </Button>
      </div>
      {notes[0] ? <p className="flow-note">{notes[0]}</p> : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      {prompts === undefined ? <p className="flow-note">Loading questions…</p> : null}
      {prompts && prompts.length === 0 ? (
        <p className="flow-note">No questions yet. Generate them from the company profile.</p>
      ) : null}
      {groups.map((group) => (
        <section key={group.name} className="topic">
          <h2>
            {group.name}
            <span>{group.rows.length}</span>
          </h2>
          <ul>
            {group.rows.map((row) => (
              <li key={row._id}>
                <input
                  className="prompt-input question"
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
                <div className="intent">
                  <Select
                    label="Intent"
                    value={row.intent}
                    options={intentOptions}
                    onValueChange={(value) =>
                      void update({ promptId: row._id, intent: value as IntentValue })
                    }
                  />
                </div>
                <Checkbox
                  aria-label="Monitor this question"
                  checked={row.monitored}
                  onCheckedChange={(checked) =>
                    void update({ promptId: row._id, monitored: checked === true })
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete question"
                  onClick={() => void remove({ promptId: row._id })}
                >
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <form
        className="add-prompt"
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
        <Input label="New question" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Select label="Category" value={category} options={categoryOptions} onValueChange={setCategory} />
        <Select
          label="Intent"
          value={intent}
          options={intentOptions}
          onValueChange={(value) => setIntent(value as IntentValue)}
        />
        <Button type="submit" variant="secondary" loading={busy === "add"}>
          Add prompt
        </Button>
      </form>
    </div>
  );
}
