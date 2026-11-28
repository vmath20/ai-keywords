export interface Market {
  id: string;
  name: string;
  flag: string;
  location: number;
  language: string;
}

/** Same country row Wow Keywords uses on the rank board. */
export const MARKETS: Market[] = [
  { id: "US", name: "USA", flag: "🇺🇸", location: 2840, language: "English" },
  { id: "UK", name: "UK", flag: "🇬🇧", location: 2826, language: "English" },
  { id: "DE", name: "Germany", flag: "🇩🇪", location: 2276, language: "German" },
  { id: "FR", name: "France", flag: "🇫🇷", location: 2250, language: "French" },
  { id: "JP", name: "Japan", flag: "🇯🇵", location: 2392, language: "Japanese" },
  { id: "IT", name: "Italy", flag: "🇮🇹", location: 2380, language: "Italian" },
  { id: "ES", name: "Spain", flag: "🇪🇸", location: 2724, language: "Spanish" },
  { id: "BR", name: "Brazil", flag: "🇧🇷", location: 2076, language: "Portuguese" },
  { id: "CA", name: "Canada", flag: "🇨🇦", location: 2124, language: "English" },
  { id: "AU", name: "Australia", flag: "🇦🇺", location: 2036, language: "English" },
];

export function marketById(id: string) {
  return MARKETS.find((market) => market.id === id);
}
