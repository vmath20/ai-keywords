import { NextResponse } from "next/server";
import { runWebsiteIntake, summarizeIntake } from "@/lib/pipelines/intake";
import { getProviderStatus } from "@/lib/providers";

/**
 * Website crawl intake preview.
 * POST { website, brandName?, topic? } → structured product/features/audience/…
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    website?: string;
    brandName?: string;
    topic?: string;
  };

  const website = body.website?.trim();
  if (!website) {
    return NextResponse.json(
      { ok: false, error: "website is required" },
      { status: 400 },
    );
  }

  const { crawl, intake } = await runWebsiteIntake(
    {
      website,
      brandName: body.brandName?.trim() || "",
      topic: body.topic?.trim() || "",
    },
    { persist: true },
  );

  return NextResponse.json({
    ok: true,
    crawl: {
      url: crawl.url,
      title: crawl.title,
      source: crawl.source,
      note: crawl.note ?? null,
      markdownPreview: crawl.markdown.slice(0, 600),
    },
    intake: summarizeIntake(intake),
    status: getProviderStatus(),
  });
}
