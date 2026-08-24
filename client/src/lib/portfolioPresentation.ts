export type PortfolioFilter = "all" | "global" | "bangladesh";
export type PortfolioStatus = "live" | "building" | "pilot" | "incubation" | "paused" | "archived";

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
