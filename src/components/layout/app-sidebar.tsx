"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/explorer", label: "Prompts" },
  { href: "/tracking", label: "Mentions" },
  { href: "/citations", label: "Citations" },
  { href: "/opportunities", label: "Briefs" },
  { href: "/trends", label: "Volume" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center px-4">
        <Link href="/" className="text-base font-medium">
          Keyword Ninja
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {links.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex h-9 items-center rounded-lg px-3 text-sm transition-colors duration-150",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              {active ? (
                <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-harbor" />
              ) : null}
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <Link
          href="/onboarding"
          className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          New research
        </Link>
      </div>
    </aside>
  );
}
