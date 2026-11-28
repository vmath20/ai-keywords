"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { buildGeoReport } from "@/lib/geo/run";
import { writeGeoReport } from "@/lib/geo/store";
import type { RunState } from "@/lib/geo/types";

function rethrowFramework(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_")
  ) {
    throw error;
  }
}

export async function runGeoReport(
  _prev: RunState,
  formData: FormData,
): Promise<RunState> {
  try {
    const website = String(formData.get("website") || "");
    const report = await buildGeoReport(website);
    await writeGeoReport(report);
    revalidatePath("/report");
    redirect("/report");
  } catch (error) {
    rethrowFramework(error);
    const message = error instanceof Error ? error.message : "The report failed.";
    return { error: message.replace(/\s+/g, " ").slice(0, 320) };
  }
}
