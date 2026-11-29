export const PENDING_SITE_KEY = "ai-keywords-site";

export function siteOrigin(input: string) {
  const value = input.trim();
  const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (!host.includes(".")) throw new Error("Enter a full website, like example.com.");
  return { origin: url.origin, domain: host };
}

export function errorText(error: unknown) {
  if (typeof error === "object" && error && "data" in error) {
    const data = (error as { data?: unknown }).data;
    if (typeof data === "string" && data.trim()) return data;
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Something went wrong.";
}
