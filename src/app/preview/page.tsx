import type { Metadata } from "next";
import { SiteFrame } from "@/components/landing/frame";
import { PreviewStudio } from "@/components/reddit/preview";
import "../reddit/reddit.css";

export const metadata: Metadata = {
  title: "Preview · Reddit Ninja",
  description: "A sample of the Reddit Ninja workspace, using the habitkit.com example from the homepage.",
};

export default function PreviewPage() {
  return (
    <SiteFrame app>
      <PreviewStudio />
    </SiteFrame>
  );
}
