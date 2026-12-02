"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type { ComponentType } from "react";
import { toolBySlug, type ToolSlug } from "@/lib/tools/catalog";
import "./kit.css";

function load(loader: () => Promise<ComponentType>) {
  return dynamic(async () => loader(), { loading: () => <p className="tool-lead">Loading the tool…</p> });
}

const panels: Record<ToolSlug, ComponentType> = {
  audience: load(() => import("@/components/tools/charts").then((mod) => mod.AudienceTool)),
  trend: load(() => import("@/components/tools/charts").then((mod) => mod.TrendTool)),
  "best-time": load(() => import("@/components/tools/panels").then((mod) => mod.BestTimeTool)),
  compare: load(() => import("@/components/tools/charts").then((mod) => mod.CompareTool)),
  benchmark: load(() => import("@/components/tools/charts").then((mod) => mod.BenchmarkTool)),
  "can-i-post": load(() => import("@/components/tools/panels").then((mod) => mod.CanPostTool)),
  related: load(() => import("@/components/tools/panels").then((mod) => mod.RelatedTool)),
  comments: load(() => import("@/components/tools/panels").then((mod) => mod.CommentsTool)),
  shadowban: load(() => import("@/components/tools/panels").then((mod) => mod.ShadowbanTool)),
};

export function ToolPage({ slug }: { slug: string }) {
  const tool = toolBySlug(slug);
  if (!tool) return null;
  const Panel = panels[tool.slug];
  return (
    <section className="kit kit-page">
      <p className="kit-back">
        <Link href="/reddit/tools">All tools</Link>
      </p>
      <Panel />
    </section>
  );
}
