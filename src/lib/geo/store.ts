import { get, put } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";
import type { GeoReport } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE_PATH = path.join(DATA_DIR, "geo-report.json");
const BLOB_PATH = "geo-report.json";

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

declare global {
  var __aiKeywordsGeoReport: GeoReport | undefined;
}

async function readBlob(): Promise<GeoReport | null> {
  if (!blobEnabled()) return null;
  const result = await get(BLOB_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const raw = await new Response(result.stream).text();
  return JSON.parse(raw) as GeoReport;
}

async function writeBlob(report: GeoReport) {
  await put(BLOB_PATH, JSON.stringify(report), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export async function readGeoReport(): Promise<GeoReport | null> {
  if (!blobEnabled() && globalThis.__aiKeywordsGeoReport) {
    return structuredClone(globalThis.__aiKeywordsGeoReport);
  }

  try {
    const stored =
      (await readBlob()) ??
      JSON.parse(await fs.readFile(FILE_PATH, "utf8")) as GeoReport;
    if (!stored?.brand?.name || !Array.isArray(stored.keywords)) return null;
    globalThis.__aiKeywordsGeoReport = stored;
    return structuredClone(stored);
  } catch {
    return null;
  }
}

export async function writeGeoReport(report: GeoReport) {
  const next = { ...report, updatedAt: new Date().toISOString() };
  globalThis.__aiKeywordsGeoReport = next;
  if (blobEnabled()) {
    await writeBlob(next);
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE_PATH, JSON.stringify(next, null, 2), "utf8");
  }
  return structuredClone(next);
}
