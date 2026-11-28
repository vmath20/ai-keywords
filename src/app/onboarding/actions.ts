"use server";

import { runOnboarding } from "@/lib/data";
import type { WebsiteIntake } from "@/lib/models";
import { runWebsiteIntake, summarizeIntake } from "@/lib/pipelines/intake";
import { getProviderStatus } from "@/lib/providers";

export async function previewWebsiteCrawl(formData: FormData) {
  const website = String(formData.get("website") ?? "").trim();
  const brandName = String(formData.get("brandName") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();

  if (!website) {
    return { ok: false as const, error: "Website URL is required." };
  }

  try {
  const { crawl, intake } = await runWebsiteIntake(
    { website, brandName, topic },
    { persist: true },
  );

  return {
    ok: true as const,
    crawl: {
      url: crawl.url,
      title: crawl.title,
      source: crawl.source,
      note: crawl.note ?? null,
    },
    intake: summarizeIntake(intake),
    status: getProviderStatus(),
  };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Crawl failed.",
    };
  }
}

export async function submitOnboarding(formData: FormData) {
  const website = String(formData.get("website") ?? "");
  const brandName = String(formData.get("brandName") ?? "");
  const topic = String(formData.get("topic") ?? "");
  const intakeRaw = String(formData.get("intakeJson") ?? "");

  let intake: WebsiteIntake | null = null;
  if (intakeRaw) {
    try {
      intake = JSON.parse(intakeRaw) as WebsiteIntake;
    } catch {
      intake = null;
    }
  }

  try {
  const result = await runOnboarding({ website, brandName, topic, intake });

  return {
    ok: true as const,
    brand: result.brand,
    promptCount: result.prompts.length,
    crawlSource: result.crawlSource,
    usingMocks: result.status.usingMocks,
    sources: result.session.sources,
    opportunityCount: result.session.opportunities.length,
    intake: result.intake
      ? summarizeIntake(result.intake)
      : null,
  };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Research failed.",
    };
  }
}
