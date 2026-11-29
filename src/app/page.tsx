import Link from "next/link";
import { WebsiteForm } from "@/components/onboard/website-form";

export const maxDuration = 60;

export default function HomePage() {
  return (
    <main className="home">
      <div className="home-frame">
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
            Start with a website. We read the company, then draft the questions
            buyers ask ChatGPT, Gemini, and Perplexity.
          </p>
          <WebsiteForm ready={Boolean(process.env.NEXT_PUBLIC_CONVEX_URL)} />
        </section>
        <footer className="home-legal">
          <Link href="/privacy" className="home-link">
            Privacy
          </Link>
          <Link href="/terms" className="home-link">
            Terms
          </Link>
        </footer>
      </div>
    </main>
  );
}
