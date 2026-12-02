import { redirect } from "next/navigation";

export default async function RedditToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/tools/${slug}`);
}
