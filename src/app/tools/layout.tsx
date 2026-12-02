import type { ReactNode } from "react";
import { SiteFrame } from "@/components/landing/frame";
import "../reddit/reddit.css";

export default function PublicReadLayout({ children }: { children: ReactNode }) {
  return <SiteFrame current="tools">{children}</SiteFrame>;
}
