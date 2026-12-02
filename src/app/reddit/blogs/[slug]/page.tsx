"use client";

import { useParams } from "next/navigation";
import { RedditStudio } from "@/components/reddit/studio";

export default function BlogArticlePage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params.slug === "string" ? params.slug : "";
  return <RedditStudio page="post" slug={slug} />;
}
