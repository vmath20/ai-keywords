import type { ReactNode } from "react";
import { SiteFrame } from "@/components/landing/frame";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <SiteFrame>
      <article className="land-legal">
        <h1>{title}</h1>
        <p className="land-legal-date">Last updated {updated}</p>
        {children}
      </article>
    </SiteFrame>
  );
}
