import { Suspense } from "react";
import type { Metadata } from "next";
import { GlossaryTerm } from "@/components/reddit/glossary";
import { glossaryTerm } from "@/components/reddit/glossary-terms";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const term = glossaryTerm(slug);
  return {
    title: term ? `${term.question} · Reddit Ninja` : "Glossary · Reddit Ninja",
    description: term?.definition ?? "That term is not in the glossary.",
  };
}

export default function GlossaryTermPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<section className="reddit-panel"><h1>Glossary</h1></section>}>
      <TermBody params={params} />
    </Suspense>
  );
}

async function TermBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <GlossaryTerm slug={slug} />;
}
