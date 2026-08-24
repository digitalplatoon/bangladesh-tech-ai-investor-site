import { describe, expect, it } from "vitest";
import { portfolioMatchesMarketScope, portfolioStatusLabels } from "./portfolioPresentation";

describe("portfolio presentation helpers", () => {
  it("keeps all ventures in the all-ventures view", () => {
    expect(portfolioMatchesMarketScope("Global", "all")).toBe(true);
    expect(portfolioMatchesMarketScope("Bangladesh / Diaspora", "all")).toBe(true);
  });

  it("separates global and Bangladesh-linked ventures consistently", () => {
    expect(portfolioMatchesMarketScope("Global", "global")).toBe(true);
    expect(portfolioMatchesMarketScope("Bangladesh", "global")).toBe(false);
    expect(portfolioMatchesMarketScope("Bangladesh / Diaspora", "bangladesh")).toBe(true);
    expect(portfolioMatchesMarketScope("Global", "bangladesh")).toBe(false);
  });

  it("uses explicit human-readable labels for every status", () => {
    expect(portfolioStatusLabels.live).toBe("Live product");
    expect(portfolioStatusLabels.building).toBe("Building");
    expect(Object.keys(portfolioStatusLabels)).toHaveLength(6);
  });
});
