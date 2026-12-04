import Link from "next/link";
import { NinjaMark } from "@/components/ninja-mark";

export default function NotFound() {
  return (
    <main className="miss">
      <div className="miss-card">
        <Link href="/" className="miss-mark">
          <NinjaMark />
          Reddit Ninja
        </Link>
        <p className="miss-kicker">404</p>
        <h1>This page is not here.</h1>
        <p>The link may be old, or the address was typed wrong.</p>
        <div className="miss-actions">
          <Link href="/">Home</Link>
          <Link href="/preview">Preview</Link>
        </div>
      </div>
    </main>
  );
}
