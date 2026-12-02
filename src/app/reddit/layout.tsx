import { Suspense } from "react";
import "./reddit.css";

export const maxDuration = 60;

export default function RedditLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
