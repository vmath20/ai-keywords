import Link from "next/link";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="home">
      <header className="home-bar">
        <Link href="/" className="wordmark">
          <span>AI</span>
          AI Keywords
        </Link>
        <Link href="/" className="home-link">
          Home
        </Link>
      </header>
      <article className="legal">
        <h1>{title}</h1>
        {children}
      </article>
    </main>
  );
}
