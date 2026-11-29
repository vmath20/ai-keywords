import Link from "next/link";
import { PromptLibrary } from "@/components/onboard/wizard";

export const maxDuration = 60;

export default function PromptsPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="flow">
        <p className="flow-note">Convex is not connected yet.</p>
      </main>
    );
  }
  return (
    <main className="flow">
      <header className="home-bar">
        <Link href="/" className="wordmark">
          <span>AI</span>
          AI Keywords
        </Link>
        <Link href="/onboard" className="home-link">
          Edit company
        </Link>
      </header>
      <div className="flow-body">
        <PromptLibrary />
      </div>
    </main>
  );
}
