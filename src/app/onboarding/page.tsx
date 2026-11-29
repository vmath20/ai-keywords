import Link from "next/link";
import { OnboardingForm } from "@/components/landing/onboarding-form";
import { MockBanner } from "@/components/layout/mock-banner";

export const maxDuration = 60;

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-background">
      <MockBanner />
      <div className="mx-auto flex w-full max-w-3xl flex-col px-8 py-12">
        <Link
          href="/"
          className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          Keyword Ninja
        </Link>
        <div className="mt-10">
          <h1 className="font-heading text-4xl text-foreground md:text-5xl">
            Research a site
          </h1>
          <p className="mt-4 max-w-xl text-base leading-6 text-secondary-foreground">
            We read the page, draft the questions, then check Google AI Overview
            mentions and AI search volume.
          </p>
        </div>
        <div className="mt-8">
          <OnboardingForm />
        </div>
      </div>
    </div>
  );
}
