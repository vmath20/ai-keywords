export interface GeoBrand {
  name: string;
  description: string;
  slogan: string;
  logoUrl: string | null;
  color: string | null;
  industry: string;
}

export interface GeoKeyword {
  id: string;
  label: string;
  group: "core" | "idea";
  phrases: Record<string, string>;
  volumes: Record<string, number>;
  named: boolean;
}

export interface GeoSource {
  title: string;
  domain: string;
  url: string;
}

export interface GeoMention {
  question: string;
  answer: string;
  volume: number;
  brandNamed: boolean;
  competitorsNamed: string[];
  sources: GeoSource[];
}

export interface GeoReport {
  id: string;
  updatedAt: string;
  website: string;
  domain: string;
  brand: GeoBrand;
  category: string;
  competitors: string[];
  keywords: GeoKeyword[];
  mentions: GeoMention[];
  mentionTotal: number;
  score: number;
  verdict: string;
  findings: string[];
  notes: string[];
  sources: {
    brand: "context" | "firecrawl";
    volume: boolean;
    mentions: boolean;
  };
}

export type RunState = { error: string } | null;
