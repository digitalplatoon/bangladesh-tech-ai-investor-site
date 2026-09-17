export type PortfolioFilter = "all" | "global" | "bangladesh";
export type PortfolioStatus = "live" | "building" | "pilot" | "incubation" | "paused" | "archived";
export type PortfolioVisualTreatment = "source-preview" | "forthcoming";

export const portfolioStatusLabels: Record<PortfolioStatus, string> = {
  live: "Live product",
  building: "Building",
  pilot: "Pilot",
  incubation: "Incubation",
  paused: "Paused",
  archived: "Archived",
};

export function portfolioMatchesMarketScope(marketScope: string, filter: PortfolioFilter) {
  if (filter === "all") return true;
  if (filter === "global") return marketScope === "Global";
  return marketScope.includes("Bangladesh");
}

export function formatPortfolioSourceCheck(verifiedAt: Date | string | null | undefined) {
  if (!verifiedAt) return null;
  const date = new Date(verifiedAt);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export function getPortfolioVisualTreatment(coverImageUrl: string | null | undefined): PortfolioVisualTreatment {
  return typeof coverImageUrl === "string" && /^\/manus-storage\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/.test(coverImageUrl)
    ? "source-preview"
    : "forthcoming";
}
