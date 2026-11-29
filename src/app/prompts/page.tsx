import { PromptLibrary } from "@/components/onboard/wizard";

export const maxDuration = 60;

export default function PromptsPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="legal-screen">
        <p>Convex is not connected yet.</p>
      </main>
    );
  }
  return <PromptLibrary />;
}
