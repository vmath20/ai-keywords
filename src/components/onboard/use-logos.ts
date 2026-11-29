"use client";

import { useEffect, useMemo } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function cleanDomain(value: string) {
  return value
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .trim()
    .toLowerCase();
}

export function useBrandLogos(domains: Array<string | undefined>) {
  const keyIn = domains.filter(Boolean).join("|");
  const list = useMemo(() => {
    const seen = new Set<string>();
    for (const domain of keyIn.split("|")) {
      const clean = domain ? cleanDomain(domain) : "";
      if (clean.includes(".")) seen.add(clean);
    }
    return [...seen].sort();
  }, [keyIn]);

  const cached = useQuery(api.logos.lookup, list.length ? { domains: list } : "skip");
  const ensure = useAction(api.logos.ensure);
  const missing = list.filter((domain) => cached && !(domain in cached)).join("|");

  useEffect(() => {
    if (!missing) return;
    void ensure({ domains: missing.split("|") });
  }, [ensure, missing]);

  return cached ?? {};
}
