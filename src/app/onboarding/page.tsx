import Link from "next/link";
import { OnboardingForm } from "@/components/landing/onboarding-form";
import { MockBanner } from "@/components/layout/mock-banner";

export default function OnboardingPage() {
  return (
    <div className="relative min-h-screen">
      <MockBanner />
      <div className="atmosphere-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-4xl flex-col justify-center px-6 py-12">
        <Link
          href="/"
          className="mb-8 text-sm text-muted-foreground transition hover:text-foreground"
        >
          ← AI Keywords
        </Link>
        <div className="animate-rise">
          <p className="text-xs uppercase tracking-[0.18em] text-harbor">Onboarding</p>
          <h1 className="mt-3 font-heading text-4xl text-ink md:text-5xl text-balance">
            Tell us what you want AI engines to recommend.
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground text-balance">
            We crawl your site for product, features, audience, and positioning, then
            feed that intake into prompt discovery. Preview the crawl first, or generate
            the full map in one step — mocks apply when secrets are unset.
          </p>
        </div>
        <div className="mt-8 animate-rise-delay-1">
          <OnboardingForm />
        </div>
      </div>
    </div>
  );
}
