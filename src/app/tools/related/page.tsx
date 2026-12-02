import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/shell";
import { RelatedTool } from "@/components/tools/panels";

export const metadata: Metadata = {
  title: "Related subreddits",
  description: "Find communities next to a subreddit, with member counts and this week’s activity.",
};

export default function RelatedPage() {
  return (
    <ToolShell current="/tools/related">
      <RelatedTool />
    </ToolShell>
  );
}
