"use client";

import { useActionState } from "react";
import { runGeoReport } from "@/app/actions";
import type { RunState } from "@/lib/geo/types";

export function PromptForm({ size = "hero" }: { size?: "hero" | "compact" }) {
  const [state, action, pending] = useActionState<RunState, FormData>(
    runGeoReport,
    null,
  );

  return (
    <form action={action} className={size === "hero" ? "prompt-hero" : "prompt-compact"}>
      <label className="sr-only" htmlFor="website">
        Website
      </label>
      <input
        id="website"
        name="website"
        type="text"
        inputMode="url"
        autoComplete="url"
        required
        placeholder="https://yoursite.com"
        disabled={pending}
        className="prompt-input"
      />
      <button type="submit" disabled={pending} className="prompt-submit">
        {pending ? "Running" : "Run report"}
      </button>
      {pending ? (
        <p className="prompt-status">
          Reading the brand, then checking AI search volume in 10 countries.
          This usually takes under a minute.
        </p>
      ) : null}
      {state?.error ? <p className="prompt-error">{state.error}</p> : null}
    </form>
  );
}
