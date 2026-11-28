export function compactVolume(value: number) {
  const volume = Math.max(0, Math.round(value));
  if (volume >= 1_000_000) {
    const scaled = volume / 1_000_000;
    return `${scaled >= 10 ? Math.round(scaled) : scaled.toFixed(1)}m`;
  }
  if (volume >= 10_000) return `${Math.round(volume / 1000)}k`;
  if (volume >= 1000) {
    const scaled = volume / 1000;
    return `${scaled.toFixed(1)}k`;
  }
  return String(volume);
}

export function volumeTone(value: number, max: number): "zero" | "low" | "mid" | "high" {
  if (!value || value <= 0) return "zero";
  if (!max) return "low";
  const ratio = value / max;
  if (ratio >= 0.45) return "high";
  if (ratio >= 0.12) return "mid";
  return "low";
}

export function hostnameOf(input: string) {
  try {
    const withProtocol = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    return new URL(withProtocol).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function normalizeWebsite(input: string) {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Enter a website.");
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new Error("Enter a website like example.com.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Enter a website like example.com.");
  }
  const domain = url.hostname.replace(/^www\./, "").toLowerCase();
  if (!domain.includes(".") || domain.startsWith(".") || domain.endsWith(".")) {
    throw new Error("Enter a full website, like example.com.");
  }
  return { url: url.origin, domain };
}

export function asStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => (typeof item === "string" ? [item] : []))
      .map((item) => item.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

export function wordBoundary(name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").trim();
  if (escaped.length < 2) return null;
  return new RegExp(`\\b${escaped}\\b`, "i");
}

export function textHasName(text: string, name: string) {
  const pattern = wordBoundary(name);
  return Boolean(pattern && pattern.test(text));
}
