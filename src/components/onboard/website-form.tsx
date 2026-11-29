"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { PENDING_SITE_KEY, siteOrigin } from "@/lib/pending-site";

export function WebsiteForm({ ready }: { ready: boolean }) {
  if (!ready) {
    return (
      <p className="prompt-status">
        Convex is not connected yet. Add NEXT_PUBLIC_CONVEX_URL, then restart the app.
      </p>
    );
  }
  return <LiveWebsiteForm />;
}

function LiveWebsiteForm() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const { origin } = siteOrigin(website);
      sessionStorage.setItem(PENDING_SITE_KEY, origin);
      setError("");
      router.push(isAuthenticated ? "/onboard" : "/login");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enter a full website, like example.com.");
    }
  }

  return (
    <form className="prompt-hero" onSubmit={submit}>
      <label className="sr-only" htmlFor="website">
        Website
      </label>
      <input
        id="website"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        type="text"
        inputMode="url"
        autoComplete="url"
        required
        placeholder="https://yoursite.com"
        className="prompt-input"
      />
      <button type="submit" className="prompt-submit" disabled={!website.trim()}>
        Continue
      </button>
      {error ? <p className="prompt-error">{error}</p> : null}
    </form>
  );
}
