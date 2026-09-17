import { describe, expect, it } from "vitest";
import { formatPortfolioSourceCheck, getPortfolioVisualTreatment, portfolioMatchesMarketScope, portfolioStatusLabels } from "./portfolioPresentation";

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

  it("formats only valid public-source check dates", () => {
    expect(formatPortfolioSourceCheck(new Date("2026-09-06T00:00:00.000Z"))).toBe("06 Sept 2026");
    expect(formatPortfolioSourceCheck(null)).toBeNull();
    expect(formatPortfolioSourceCheck("not-a-date")).toBeNull();
  });

  it("uses source previews only for safe uploaded image paths", () => {
    expect(getPortfolioVisualTreatment("/manus-storage/visitbd_fd56df6d.webp")).toBe("source-preview");
    expect(getPortfolioVisualTreatment("https://visitbd.org/hero.webp")).toBe("forthcoming");
    expect(getPortfolioVisualTreatment(null)).toBe("forthcoming");
  });
});
