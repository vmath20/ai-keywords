"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  ChartSpline,
  Compass,
  FileSearch,
  Lightbulb,
  Radar,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/explorer", label: "Prompt explorer", icon: Compass },
  { href: "/tracking", label: "Brand tracking", icon: Radar },
  { href: "/citations", label: "Citations", icon: FileSearch },
  { href: "/opportunities", label: "Opportunities", icon: Lightbulb },
  { href: "/trends", label: "Trends", icon: ChartSpline },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-6">
        <Link href="/" className="group block">
          <p className="font-heading text-2xl tracking-tight text-sidebar-foreground">
            AI Keywords
          </p>
          <p className="mt-1 text-xs text-sidebar-foreground/65 transition group-hover:text-sidebar-primary">
            AI-search research
          </p>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 opacity-80" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <Link
          href="/onboarding"
          className="flex items-center gap-2 text-sm text-sidebar-foreground/70 transition hover:text-sidebar-primary"
        >
          <BookOpenText className="size-4" />
          Re-run onboarding
        </Link>
      </div>
    </aside>
  );
}
