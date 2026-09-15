import type { PortfolioStatus } from "./portfolioPresentation";

export type PortfolioDraft = {
  id?: number;
  name: string;
  slug: string;
  canonicalUrl: string;
  category: string;
  marketScope: string;
  status: PortfolioStatus;
  shortDescription: string;
  proofText: string;
  evidenceUrl: string;
  sortOrder: number;
  isPublic: boolean;
  featured: boolean;
  verifiedAt: Date | null;
};

export type PortfolioRecord = Omit<PortfolioDraft, "canonicalUrl" | "proofText" | "evidenceUrl"> & {
  id: number;
  canonicalUrl: string | null;
  proofText: string | null;
  evidenceUrl: string | null;
};

export function createEmptyPortfolioDraft(sortOrder: number): PortfolioDraft {
  return {
    name: "",
    slug: "",
    canonicalUrl: "",
    category: "",
    marketScope: "Bangladesh",
    status: "building",
    shortDescription: "",
    proofText: "",
    evidenceUrl: "",
    sortOrder,
    isPublic: true,
    featured: false,
    verifiedAt: null,
  };
}

export function draftFromPortfolioRecord(project: PortfolioRecord): PortfolioDraft {
  return {
    ...project,
    canonicalUrl: project.canonicalUrl ?? "",
    proofText: project.proofText ?? "",
    evidenceUrl: project.evidenceUrl ?? "",
  };
}

export function formatPortfolioDateInput(verifiedAt: Date | null | undefined) {
  if (!verifiedAt || Number.isNaN(verifiedAt.getTime())) return "";
  return verifiedAt.toISOString().slice(0, 10);
}

export function parsePortfolioDateInput(value: string) {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function toPortfolioInput(draft: PortfolioDraft) {
  return {
    name: draft.name.trim(),
    slug: draft.slug.trim().toLowerCase(),
    canonicalUrl: draft.canonicalUrl.trim() || null,
    category: draft.category.trim(),
    marketScope: draft.marketScope.trim(),
    status: draft.status,
    shortDescription: draft.shortDescription.trim(),
    proofText: draft.proofText.trim() || null,
    evidenceUrl: draft.evidenceUrl.trim() || null,
    sortOrder: Number(draft.sortOrder),
    isPublic: draft.isPublic,
    featured: draft.featured,
    verifiedAt: draft.verifiedAt,
  };
}
