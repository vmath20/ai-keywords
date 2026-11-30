import { Dashboard } from "@/components/dashboard/board";

export const maxDuration = 60;

export default function DashboardPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="legal-screen">
        <p>Convex is not connected yet.</p>
      </main>
    );
  }
  return <Dashboard />;
}
