import type { ReactNode } from "react";
import { SiteFrame } from "@/components/landing/frame";
import "../reddit/reddit.css";

export default function GlossaryLayout({ children }: { children: ReactNode }) {
  return <SiteFrame current="glossary">{children}</SiteFrame>;
}
