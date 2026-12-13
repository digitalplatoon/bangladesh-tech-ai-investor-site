import type { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/lib/trpc";

export type HeadMeta = {
  title: string;
  description: string;
  keywords: string[];
  imagePath?: string;
  canonicalPath?: string;
  noindex?: boolean;
  notFound?: boolean;
};

export type SsrPrefetch = {
  marketDashboard: () => Promise<unknown>;
  portfolioList: () => Promise<unknown>;
};

const siteTitle = "Bangladesh Tech & AI — 2030 Investor Opportunity";
const siteDescription = "An evidence-led 2030 investor opportunity map for Bangladesh technology and AI.";
const siteKeywords = ["Bangladesh AI investment", "Bangladesh technology", "Bengali NLP", "AI-enabled ITES", "fintech AI", "agritech AI"];
const siteImagePath = "/manus-storage/bangladesh-map-3d_3c60f287.png";

function seed(queryClient: QueryClient, key: unknown, data: unknown) {
  (queryClient as unknown as { setQueryData: (queryKey: unknown, value: unknown) => void }).setQueryData(key, data);
}

export async function prefetchForPath(url: string, queryClient: QueryClient, prefetch: SsrPrefetch): Promise<HeadMeta> {
  let pathOnly = url.split("?")[0];
  try {
    pathOnly = decodeURI(pathOnly);
  } catch {
    // Preserve malformed paths for the genuine not-found branch below.
  }
  const path = pathOnly.replace(/\/+$/, "") || "/";

  if (path === "/") {
    const dashboard = await prefetch.marketDashboard();
    seed(queryClient, getQueryKey(trpc.market.dashboard, undefined, "query"), dashboard);
    return { title: siteTitle, description: siteDescription, keywords: siteKeywords, imagePath: siteImagePath, canonicalPath: "/" };
  }

  if (path === "/ecosystem") {
    const portfolio = await prefetch.portfolioList();
    seed(queryClient, getQueryKey(trpc.portfolio.list, undefined, "query"), portfolio);
    return {
      title: "StartBD Ecosystem — Global AI & Bangladesh Digital Infrastructure",
      description: "StartBD Ecosystem: selected global AI products and Bangladesh digital-infrastructure ventures from the operator behind Bangladesh Tech & AI.",
      keywords: ["StartBD Ecosystem", "Bangladesh digital infrastructure", "global AI portfolio", "Bangladesh startups", "AI ventures", "venture portfolio"],
      imagePath: "/manus-storage/bangladesh-regional-infrastructure-map_672bfb6e.png",
      canonicalPath: "/ecosystem",
    };
  }

  if (path === "/admin/portfolio" || path.startsWith("/admin/")) {
    return { title: "StartBD Portfolio Control Room", description: siteDescription, keywords: ["StartBD portfolio", "venture records", "portfolio administration"], imagePath: siteImagePath, noindex: true };
  }

  return { title: siteTitle, description: siteDescription, keywords: siteKeywords, imagePath: siteImagePath, notFound: true };
}
