import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/shell";
import { ShadowbanTool } from "@/components/tools/panels";

export const metadata: Metadata = {
  title: "Shadowban check",
  description: "Check whether a Reddit username is public, suspended, or missing. No login.",
};

export default function ShadowbanPage() {
  return (
    <ToolShell current="/tools/shadowban">
      <ShadowbanTool />
    </ToolShell>
  );
}
