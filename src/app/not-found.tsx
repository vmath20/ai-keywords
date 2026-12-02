import Link from "next/link";
import { NinjaMark } from "@/components/ninja-mark";

export default function NotFound() {
  return (
    <main className="legal-screen">
      <Link href="/" className="legal-mark">
        <NinjaMark />
        Reddit Ninja
      </Link>
      <article>
        <h1>404</h1>
        <p>This page is not found.</p>
        <p>
          <Link href="/">Back home</Link>
        </p>
      </article>
    </main>
  );
}
