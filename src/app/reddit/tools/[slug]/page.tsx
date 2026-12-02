import { RedditStudio } from "@/components/reddit/studio";

export const maxDuration = 60;

export default async function RedditToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <RedditStudio page="tools" slug={slug} />;
}
