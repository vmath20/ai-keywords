import { HomeScreen } from "@/components/onboard/website-form";

export const maxDuration = 60;

export default function HomePage() {
  return <HomeScreen ready={Boolean(process.env.NEXT_PUBLIC_CONVEX_URL)} />;
}
