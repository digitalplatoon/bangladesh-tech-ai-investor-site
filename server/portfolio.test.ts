import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({
  createInvestorInquiry: vi.fn(),
  createPortfolioProject: vi.fn(),
  getAllPortfolioProjects: vi.fn(async () => []),
  getMarketDashboardRecords: vi.fn(async () => ({ metrics: [], milestones: [] })),
  getPublicPortfolioProjects: vi.fn(async () => [
    {
      id: 1,
      name: "Interior of AI",
      slug: "interior-of-ai",
      canonicalUrl: "https://interiorofai.com",
      category: "Design AI",
      marketScope: "Global",
      status: "live",
      shortDescription: "AI-powered room redesign and interior visualisation for global customers.",
      proofText: "Public product link verified.",
      evidenceUrl: "https://interiorofai.com",
      coverImageUrl: "/manus-storage/interior-of-ai_fb144210.webp",
      sortOrder: 1,
      isPublic: true,
      featured: true,
      verifiedAt: new Date("2026-08-24T00:00:00Z"),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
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

function adminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "owner-id",
      name: "Portfolio Owner",
      email: "owner@example.com",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function memberContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "member-id",
      name: "Portfolio Member",
      email: "member@example.com",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const createInput = {
  name: "BanglaAgent",
  slug: "bangla-agent",
  canonicalUrl: null,
  category: "Bangla AI",
  marketScope: "Bangladesh",
  status: "building" as const,
  shortDescription: "Bangla-first AI agent concept for local-language workflows and service delivery.",
  proofText: "Building toward Bangla-aware business and public-service workflows.",
  evidenceUrl: null,
  coverImageUrl: null,
  sortOrder: 6,
  isPublic: true,
  featured: false,
  verifiedAt: null,
};

describe("portfolio API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the public portfolio catalogue without requiring a session", async () => {
    const caller = appRouter.createCaller(publicContext());

    const portfolio = await caller.portfolio.list();

    expect(portfolio).toHaveLength(1);
    expect(portfolio[0]).toMatchObject({ name: "Interior of AI", status: "live", isPublic: true });
    expect(databaseMocks.getPublicPortfolioProjects).toHaveBeenCalledOnce();
  });

  it("rejects portfolio creation from an unauthenticated caller", async () => {
    const caller = appRouter.createCaller(publicContext());

    await expect(caller.portfolio.create(createInput)).rejects.toBeDefined();
    expect(databaseMocks.createPortfolioProject).not.toHaveBeenCalled();
  });

  it("allows an owner-admin to create a validated portfolio project", async () => {
    const caller = appRouter.createCaller(adminContext());

    await expect(caller.portfolio.create(createInput)).resolves.toEqual({ success: true });
    expect(databaseMocks.createPortfolioProject).toHaveBeenCalledWith(expect.objectContaining({
      name: "BanglaAgent",
      canonicalUrl: null,
      coverImageUrl: null,
      status: "building",
      isPublic: true,
    }));
  });

  it("allows an owner-admin to update, archive, and reorder portfolio records", async () => {
    const caller = appRouter.createCaller(adminContext());

    await expect(caller.portfolio.update({ id: 1, ...createInput, name: "BanglaAgent Studio" })).resolves.toEqual({ success: true });
    await expect(caller.portfolio.reorder({ id: 1, sortOrder: 2 })).resolves.toEqual({ success: true });
    await expect(caller.portfolio.archive({ id: 1 })).resolves.toEqual({ success: true });

    expect(databaseMocks.updatePortfolioProject).toHaveBeenNthCalledWith(1, 1, expect.objectContaining({ name: "BanglaAgent Studio" }));
    expect(databaseMocks.updatePortfolioProject).toHaveBeenNthCalledWith(2, 1, { sortOrder: 2 });
    expect(databaseMocks.updatePortfolioProject).toHaveBeenNthCalledWith(3, 1, { status: "archived", isPublic: false, featured: false });
  });

  it("rejects invalid portfolio inputs before persistence", async () => {
    const caller = appRouter.createCaller(adminContext());

    await expect(caller.portfolio.create({ ...createInput, slug: "Invalid slug" })).rejects.toBeDefined();
    await expect(caller.portfolio.create({ ...createInput, canonicalUrl: "http://example.com" })).rejects.toBeDefined();
    await expect(caller.portfolio.create({ ...createInput, coverImageUrl: "https://example.com/preview.webp" })).rejects.toBeDefined();
    await expect(caller.portfolio.create({ ...createInput, shortDescription: "Too short" })).rejects.toBeDefined();
    await expect(caller.portfolio.create({ ...createInput, status: "live", canonicalUrl: null })).rejects.toBeDefined();

    expect(databaseMocks.createPortfolioProject).not.toHaveBeenCalled();
  });

  it("rejects signed-in non-admin portfolio management", async () => {
    const caller = appRouter.createCaller(memberContext());

    await expect(caller.portfolio.adminList()).rejects.toBeDefined();
    await expect(caller.portfolio.create(createInput)).rejects.toBeDefined();
    expect(databaseMocks.getAllPortfolioProjects).not.toHaveBeenCalled();
    expect(databaseMocks.createPortfolioProject).not.toHaveBeenCalled();
  });
});
