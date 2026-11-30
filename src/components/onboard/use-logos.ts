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

export function brandNameKey(name: string) {
  return `name:${name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`;
}

export function useNamedLogos(names: Array<string | undefined>) {
  const keyIn = names.filter(Boolean).join("|");
  const list = useMemo(() => {
    const seen = new Set<string>();
    for (const name of keyIn.split("|")) {
      const clean = name.replace(/\s+/g, " ").trim();
      if (clean.length >= 3) seen.add(clean);
    }
    return [...seen].sort();
  }, [keyIn]);
  const keys = list.map(brandNameKey);
  const cached = useQuery(api.logos.lookup, keys.length ? { domains: keys } : "skip");
  const ensure = useAction(api.logos.ensureNames);
  const missing = list.filter((name) => cached && !(brandNameKey(name) in cached)).join("|");

  useEffect(() => {
    if (!missing) return;
    void ensure({ names: missing.split("|").slice(0, 8) });
  }, [ensure, missing]);

  return cached ?? {};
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
