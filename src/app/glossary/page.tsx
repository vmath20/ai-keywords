import type { Metadata } from "next";
import { GlossaryIndex } from "@/components/reddit/glossary";

export const metadata: Metadata = {
  title: "Glossary · Reddit Ninja",
  description: "Definitions for the SEO, answer-engine, marketing, and Reddit terms around finding people who are already asking.",
};

export default function GlossaryPage() {
  return <GlossaryIndex />;
}
