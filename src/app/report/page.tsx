import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ReportDesk } from "@/components/geo/report-desk";
import { readGeoReport } from "@/lib/geo/store";

export const maxDuration = 60;

export default function ReportPage() {
  return (
    <main className="report-page">
      <Suspense fallback={<div className="desk desk-skeleton" />}>
        <ReportBody />
      </Suspense>
    </main>
  );
}

async function ReportBody() {
  await connection();
  const report = await readGeoReport();
  if (!report) {
    return (
      <div className="empty-report">
        <h1>No report yet</h1>
        <p>Paste a website on the home page and run it.</p>
        <Link href="/">Run a site</Link>
      </div>
    );
  }

  const delta = Date.now() - new Date(report.updatedAt).getTime();
  const checked =
    delta < 120_000
      ? "Checked just now"
      : delta < 3_600_000
        ? `Checked ${Math.max(1, Math.round(delta / 60_000))}m ago`
        : delta < 86_400_000
          ? `Checked ${Math.round(delta / 3_600_000)}h ago`
          : `Checked ${report.updatedAt.slice(0, 10)}`;

  return <ReportDesk report={report} checked={checked} />;
}
