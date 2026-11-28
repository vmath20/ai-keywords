import Link from "next/link";
import { ArrowRight, Radar, Search, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="atmosphere-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-24 top-24 size-72 rounded-full bg-harbor/15 blur-3xl animate-drift" />
      <div className="pointer-events-none absolute -left-16 bottom-20 size-80 rounded-full bg-signal/20 blur-3xl animate-drift" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <p className="font-heading text-2xl tracking-tight md:text-3xl">AI Keywords</p>
        <div className="flex items-center gap-3">
          <Link
            href="/explorer"
            className="hidden text-sm text-muted-foreground transition hover:text-foreground sm:inline"
          >
            View demo
          </Link>
          <Link
            href="#auth"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
          >
            Sign in
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-5.5rem)] w-full max-w-6xl items-center gap-10 px-6 pb-16 pt-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="animate-rise">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-harbor">
            <span className="size-2 rounded-full bg-signal animate-signal" />
            AI-search keyword research
          </p>
          <h1 className="font-heading text-5xl leading-[1.05] text-ink text-balance md:text-6xl lg:text-7xl">
            AI Keywords
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground text-balance">
            Discover the prompts people ask ChatGPT, Claude, Gemini, and Perplexity —
            then win the recommendations.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 animate-rise-delay-1">
            <Link
              href="/onboarding"
              className={cn(buttonVariants({ size: "lg" }), "gap-2")}
            >
              Start with your brand
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/explorer"
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              Explore sample prompts
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground animate-rise-delay-2">
            <li className="inline-flex items-center gap-2">
              <Search className="size-4 text-harbor" /> Prompt discovery
            </li>
            <li className="inline-flex items-center gap-2">
              <Radar className="size-4 text-harbor" /> Share of voice
            </li>
            <li className="inline-flex items-center gap-2">
              <Sparkles className="size-4 text-harbor" /> Content briefs
            </li>
          </ul>
        </div>

        <div
          id="auth"
          className="surface-panel relative overflow-hidden p-6 animate-rise-delay-1 md:p-8"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-harbor via-signal to-transparent" />
          <h2 className="font-heading text-2xl text-ink">Sign in</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Auth is a placeholder for the MVP shell. Continue into the demo workspace
            without credentials.
          </p>
          <form className="mt-6 space-y-4" action="/explorer">
            <div className="space-y-2">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@company.com"
                defaultValue="demo@ai-keywords.app"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                defaultValue="demo-password"
              />
            </div>
            <Button type="submit" className="w-full">
              Continue to workspace
            </Button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Supabase Auth / Cursor identity plugs in during phase 6.
          </p>
        </div>
      </section>
    </div>
  );
}
