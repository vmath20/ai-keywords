import Link from "next/link";
import { Wordmark } from "@/components/studio/chrome";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="legal-screen">
      <Wordmark />
      <article>
        <h1>{title}</h1>
        {children}
        <p>
          <Link href="/">Back</Link>
        </p>
      </article>
    </main>
  );
}
