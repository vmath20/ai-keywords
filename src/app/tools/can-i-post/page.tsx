import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/shell";
import { CanPostTool } from "@/components/tools/panels";

export const metadata: Metadata = {
  title: "Can I post this here?",
  description: "Check a draft against a subreddit’s public rules before you post it.",
};

export default function CanPostPage() {
  return (
    <ToolShell current="/tools/can-i-post">
      <CanPostTool />
    </ToolShell>
  );
}
