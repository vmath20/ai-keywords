import Link from "next/link";
import { Wizard } from "@/components/onboard/wizard";

export const maxDuration = 60;

export default function OnboardPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="flow">
        <p className="flow-note">
          Convex is not connected yet. Add NEXT_PUBLIC_CONVEX_URL, then restart the app.
        </p>
        <Link href="/">Back</Link>
      </main>
    );
  }
  return (
    <main className="flow">
      <Wizard />
    </main>
  );
}
