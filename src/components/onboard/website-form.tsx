"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { ProductPreview, Studio } from "@/components/studio/chrome";
import { PENDING_SITE_KEY, siteOrigin } from "@/lib/pending-site";

export function HomeScreen({ ready }: { ready: boolean }) {
  const [domain, setDomain] = useState("");
  const logo = domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64` : null;
  return (
    <Studio
      step={0}
      preview={
        <ProductPreview
          name={domain || "Your company"}
          domain={domain}
          logoUrl={logo}
          variant="overview"
        />
      }
    >
      <h1>What site should Keyword Ninja track?</h1>
      {ready ? (
        <WebsiteForm onDomain={setDomain} />
      ) : (
        <p className="studio-copy">Convex is not connected yet. Add NEXT_PUBLIC_CONVEX_URL, then restart the app.</p>
      )}
    </Studio>
  );
}

function WebsiteForm({ onDomain }: { onDomain: (domain: string) => void }) {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const domain = useMemo(() => {
    try {
      return siteOrigin(website).domain;
    } catch {
      return "";
    }
  }, [website]);

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const site = siteOrigin(website);
      sessionStorage.setItem(PENDING_SITE_KEY, site.origin);
      setError("");
      router.push(isAuthenticated ? "/onboard" : "/login");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enter a full website, like example.com.");
    }
  }

  return (
    <form onSubmit={submit}>
      <label className="field-label" htmlFor="website">
        Website
      </label>
      <label className="url-field">
        {domain ? (
          <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`} alt="" width={16} height={16} />
        ) : null}
        <input
          id="website"
          value={website}
          onChange={(event) => {
            setWebsite(event.target.value);
            try {
              onDomain(siteOrigin(event.target.value).domain);
            } catch {
              onDomain("");
            }
          }}
          type="text"
          inputMode="url"
          autoComplete="url"
          required
          placeholder="https://yoursite.com"
        />
      </label>
      {error ? <p className="prompt-error">{error}</p> : null}
      <button type="submit" className="jam-next block" disabled={!website.trim()}>
        Continue
      </button>
    </form>
  );
}
