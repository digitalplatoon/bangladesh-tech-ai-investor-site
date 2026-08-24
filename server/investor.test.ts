import { describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({
  createInvestorInquiry: vi.fn(),
  createPortfolioProject: vi.fn(),
  getAllPortfolioProjects: vi.fn(),
  getMarketDashboardRecords: vi.fn(async () => ({
    metrics: [
      { id: 1, metricKey: "ict_exports", label: "ICT-service exports", latestValue: 740.9, latestPeriod: "2025", previousValue: 405.1, previousPeriod: "2020", supportingValue: 82.9, evidenceState: "Reported evidence", note: null, sourceName: "World Bank WDI", sourceUrl: "https://data.worldbank.org/indicator/BX.GSR.CCIS.CD", lastUpdated: new Date("2026-08-24T00:00:00Z") },
      { id: 2, metricKey: "startup_funding", label: "Startup funding", latestValue: 6, latestPeriod: "H1 2026", previousValue: 120, previousPeriod: "H1 2025", supportingValue: 90, evidenceState: "Reported evidence", note: null, sourceName: "LightCastle", sourceUrl: "https://lightcastlepartners.com/", lastUpdated: new Date("2026-08-24T00:00:00Z") },
    ],
    milestones: [{ id: 1, milestoneDate: "2026-02-08", title: "Public consultation concluded", status: "Reported milestone", detail: "Responses are under review.", sourceUrl: "https://aipolicy.gov.bd/", lastUpdated: new Date("2026-08-24T00:00:00Z") }],
  })),
  getPublicPortfolioProjects: vi.fn(),
  updatePortfolioProject: vi.fn(),
}));

vi.mock("./db", () => databaseMocks);
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function publicContext(): TrpcContext {
  return {
    user: null,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("public investor data", () => {
  it("returns a source-linked dashboard snapshot with dated ICT, funding, and policy signals", async () => {
    const caller = appRouter.createCaller(publicContext());
    const dashboard = await caller.market.dashboard();

    expect(dashboard.ictExports.latestValue).toBe(740.9);
    expect(dashboard.ictExports.sourceUrl).toContain("worldbank.org");
    expect(dashboard.startupFunding.latestPeriod).toBe("H1 2026");
    expect(dashboard.policyMilestones).toHaveLength(1);
    expect(dashboard.policyMilestones[0]?.sourceUrl).toContain("aipolicy.gov.bd");
  });

  it("rejects an invalid investor email before attempting persistence", async () => {
    const caller = appRouter.createCaller(publicContext());

    await expect(caller.investor.requestMaterials({
      fullName: "Investor Example",
      email: "invalid-email",
      investmentFocus: "Bengali NLP / voice AI",
      requestedMaterials: ["full-deck"],
    })).rejects.toBeDefined();
  });

  it("passes a valid public material request to the persistence layer", async () => {
    const caller = appRouter.createCaller(publicContext());
    await caller.investor.requestMaterials({
      fullName: "Investor Example",
      email: "investor@example.com",
      investmentFocus: "Bengali NLP / voice AI",
      requestedMaterials: ["full-deck", "case-study"],
    });

    expect(databaseMocks.createInvestorInquiry).toHaveBeenCalledWith(expect.objectContaining({
      fullName: "Investor Example",
      requestedMaterials: "full-deck,case-study",
    }));
  });
});
