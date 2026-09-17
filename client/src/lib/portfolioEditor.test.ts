import { describe, expect, it } from "vitest";
import { createEmptyPortfolioDraft, draftFromPortfolioRecord, formatPortfolioDateInput, parsePortfolioDateInput, toPortfolioInput } from "./portfolioEditor";

describe("portfolio editor helpers", () => {
  it("creates a building draft with safe publication defaults", () => {
    expect(createEmptyPortfolioDraft(9)).toMatchObject({
      marketScope: "Bangladesh",
      status: "building",
      isPublic: true,
      featured: false,
      sortOrder: 9,
    });
  });

  it("normalizes nullable record fields for editable form inputs", () => {
    const draft = draftFromPortfolioRecord({
      id: 1,
      name: "VisitBD",
      slug: "visitbd",
      canonicalUrl: null,
      category: "Tourism & Hospitality",
      marketScope: "Bangladesh",
      status: "building",
      shortDescription: "Digital destination layer for Bangladesh tourism discovery and hospitality connections.",
      proofText: null,
      evidenceUrl: null,
      coverImageUrl: null,
      sortOrder: 7,
      isPublic: true,
      featured: false,
      verifiedAt: null,
    });

    expect(draft.canonicalUrl).toBe("");
    expect(draft.proofText).toBe("");
    expect(draft.evidenceUrl).toBe("");
    expect(draft.coverImageUrl).toBe("");
  });

  it("trims text, lowercases slugs, and converts empty optional URLs to null", () => {
    const input = toPortfolioInput({
      ...createEmptyPortfolioDraft(4),
      name: "  BanglaAgent  ",
      slug: "  BANGLA-AGENT  ",
      category: "  Bangla AI ",
      shortDescription: "  Bangla-first AI agent concept for local-language workflows and service delivery.  ",
    });

    expect(input).toMatchObject({
      name: "BanglaAgent",
      slug: "bangla-agent",
      category: "Bangla AI",
      canonicalUrl: null,
      evidenceUrl: null,
      proofText: null,
      coverImageUrl: null,
    });
  });

  it("trims a source-attributed preview asset path", () => {
    const input = toPortfolioInput({
      ...createEmptyPortfolioDraft(4),
      name: "BanglaAgent",
      slug: "bangla-agent",
      category: "Bangla AI",
      shortDescription: "Bangla-first AI agent concept for local-language workflows and service delivery.",
      coverImageUrl: "  /manus-storage/bangla-agent_817dad1f.webp  ",
    });

    expect(input.coverImageUrl).toBe("/manus-storage/bangla-agent_817dad1f.webp");
  });

  it("round-trips the optional source-check date as a UTC calendar date", () => {
    const parsed = parsePortfolioDateInput("2026-09-06");
    expect(parsed?.toISOString()).toBe("2026-09-06T00:00:00.000Z");
    expect(formatPortfolioDateInput(parsed)).toBe("2026-09-06");
    expect(parsePortfolioDateInput("")).toBeNull();
  });
});
