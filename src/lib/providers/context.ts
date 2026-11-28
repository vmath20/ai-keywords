import { ProviderHttpError, postJson } from "./http";
import type { GeoBrand } from "../geo/types";

interface ContextLogo {
  url?: string;
  mode?: string;
  type?: string;
}

interface ContextBrand {
  domain?: string;
  title?: string;
  description?: string;
  slogan?: string;
  colors?: Array<{ hex?: string; name?: string }> | null;
  logos?: ContextLogo[] | null;
  industries?: { eic?: Array<{ industry?: string; subindustry?: string }> } | null;
}

export function hasContextCredentials() {
  return Boolean(process.env.CONTEXT_DEV_API_KEY?.trim());
}

function pickLogo(logos: ContextLogo[] | null | undefined) {
  const list = Array.isArray(logos) ? logos.filter((logo) => logo.url) : [];
  const iconForDark = list.find((logo) => logo.type === "icon" && logo.mode === "dark");
  const logoForDark = list.find((logo) => logo.type === "logo" && logo.mode === "dark");
  const opaqueIcon = list.find(
    (logo) => logo.type === "icon" && logo.mode === "has_opaque_background",
  );
  const anyIcon = list.find((logo) => logo.type === "icon");
  return (iconForDark || logoForDark || opaqueIcon || anyIcon || list[0])?.url ?? null;
}

export async function retrieveBrand(domain: string): Promise<GeoBrand> {
  if (!hasContextCredentials()) {
    throw new Error("CONTEXT_DEV_API_KEY is not set.");
  }

  let payload: { brand?: ContextBrand };
  try {
    payload = await postJson<{ brand?: ContextBrand }>(
      "https://api.context.dev/v1/brand/retrieve",
      {
        type: "by_domain",
        domain,
        maxSpeed: true,
        timeoutMS: 25_000,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.CONTEXT_DEV_API_KEY!.trim()}`,
        },
        timeoutMs: 28_000,
      },
    );
  } catch (error) {
    if (error instanceof ProviderHttpError && (error.status === 400 || error.status === 404)) {
      throw new Error(`No brand profile for ${domain}.`);
    }
    if (error instanceof ProviderHttpError && error.status === 401) {
      throw new Error("Context.dev rejected the API key.");
    }
    throw new Error(
      `Context.dev could not read ${domain} (${error instanceof Error ? error.message : "unknown"}).`,
    );
  }

  const brand = payload.brand;
  if (!brand?.title && !brand?.description) {
    throw new Error(`No brand profile for ${domain}.`);
  }

  const industry = brand.industries?.eic?.[0];
  const industryLabel = [industry?.industry, industry?.subindustry]
    .filter(Boolean)
    .join(" · ");

  return {
    name: brand.title?.trim() || domain,
    description: brand.description?.replace(/\s+/g, " ").trim() || "",
    slogan: brand.slogan?.replace(/\s+/g, " ").trim() || "",
    logoUrl: pickLogo(brand.logos),
    color: brand.colors?.find((color) => color.hex)?.hex || null,
    industry: industryLabel,
  };
}
