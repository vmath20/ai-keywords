import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/shell";
import { CommentsTool } from "@/components/tools/panels";

export const metadata: Metadata = {
  title: "Comment search",
  description: "Search Reddit comments for a phrase and open the thread they came from.",
};

export default function CommentsPage() {
  return (
    <ToolShell current="/tools/comments">
      <CommentsTool />
    </ToolShell>
  );
}
