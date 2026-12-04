import Link from "next/link";
import { NinjaMark } from "@/components/ninja-mark";

export default function NotFound() {
  return (
    <main className="miss-page">
      <div className="miss-rail">
        <Link href="/" className="miss-brand">
          <NinjaMark />
          Reddit Ninja
        </Link>
        <p className="miss-num">404</p>
      </div>
      <div className="miss-main">
        <p className="miss-kicker">Missing page</p>
        <h1>This page is not here.</h1>
        <p>The link may be old, or the address was typed wrong. The rest of Reddit Ninja is still where you left it.</p>
        <div className="miss-links">
          <Link href="/">Home</Link>
          <Link href="/preview">Preview</Link>
          <Link href="/reddit">Dashboard</Link>
        </div>
      </div>
    </main>
  );
}
