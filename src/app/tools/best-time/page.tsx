import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/shell";
import { BestTimeTool } from "@/components/tools/panels";

export const metadata: Metadata = {
  title: "Best time to post",
  description: "See which hours a subreddit’s top posts from this month went up, in your timezone.",
};

export default function BestTimePage() {
  return (
    <ToolShell current="/tools/best-time">
      <BestTimeTool />
    </ToolShell>
  );
}
