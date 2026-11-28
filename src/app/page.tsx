import Link from "next/link";
import { PromptForm } from "@/components/geo/prompt-form";

export const maxDuration = 60;

export default function HomePage() {
  return (
    <main className="home">
      <header className="home-bar">
        <Link href="/" className="wordmark">
          <span>AI</span>
          AI Keywords
        </Link>
        <Link href="/report" className="home-link">
          Last report
        </Link>
      </header>
      <section className="home-hero">
        <h1>
          See which AI answers
          <br />
          name your brand.
        </h1>
        <p>
          One website. We read the brand, then measure the prompts people ask
          across 10 countries.
        </p>
        <PromptForm />
      </section>
    </main>
  );
}
