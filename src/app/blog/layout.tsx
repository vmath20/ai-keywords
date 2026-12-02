import type { ReactNode } from "react";
import { SiteFrame } from "@/components/landing/frame";
import "../reddit/reddit.css";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <SiteFrame current="blog">{children}</SiteFrame>;
}
