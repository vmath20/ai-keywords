import { Suspense } from "react";
import { SiteFrame } from "@/components/landing/frame";
import "./reddit.css";

export const maxDuration = 60;

export default function RedditLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <SiteFrame app>{children}</SiteFrame>
    </Suspense>
  );
}
